const { User, Property, Chat } = require('../models');

const getStats = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can access stats' });
    }
    
    const totalUsers = await User.count();
    const totalProperties = await Property.count();
    const pendingVerifications = await Property.count({
      where: { verificationStatus: 'pending' }
    });
    const activeChats = await Chat.count({
      where: { status: 'active' }
    });
    const totalTenants = await User.count({
      where: { role: 'tenant' }
    });
    const totalOwners = await User.count({
      where: { role: 'owner' }
    });
    
    // Calculate placed tenants (tenants with accepted interests)
    const placedTenants = await Chat.count({
      where: { status: 'closed' }
    });
    
    res.json({
      totalUsers,
      totalProperties,
      pendingVerifications,
      activeChats,
      totalTenants,
      totalOwners,
      placedTenants
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

const getUserById = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can access user details' });
    }
    
    const { id } = req.params;
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] } // Exclude password field
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user details' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can access user list' });
    }
    
    const users = await User.findAll({
      attributes: { exclude: ['password'] }, // Exclude password field
      order: [['createdAt', 'DESC']]
    });
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

const updateUserVerification = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can update user verification status' });
    }
    
    const { id } = req.params;
    const { verified } = req.body;
    
    // Prevent admins from unverifying themselves
    if (id === req.user.id && !verified) {
      return res.status(400).json({ error: 'Admins cannot unverify themselves' });
    }
    
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update verification status
    user.verified = verified;
    await user.save();
    
    // Return updated user (excluding password)
    const updatedUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      verified: user.verified,
      createdAt: user.createdAt
    };
    
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user verification status' });
  }
};

// Delete user function
const deleteUser = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can delete users' });
    }
    
    const { id } = req.params;
    
    // Prevent admins from deleting themselves
    if (id === req.user.id) {
      return res.status(400).json({ error: 'Admins cannot delete themselves' });
    }
    
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Prevent deletion of any admin user
    if (user.role === 'admin') {
      return res.status(400).json({ error: 'Cannot delete admin users' });
    }
    
    // Delete the user
    await user.destroy();
    
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

module.exports = {
  getStats,
  getUserById,
  getAllUsers,
  updateUserVerification,
  deleteUser
};