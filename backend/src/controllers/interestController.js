const { Interest, Property, User, Chat } = require('../models');

const createInterest = async (req, res) => {
  try {
    // Check if user is verified (except for admin accounts)
    if (!req.user.verified && req.user.role !== 'admin') {
      return res.status(401).json({ error: 'Please verify your email before marking interest in properties' });
    }
    
    const { propertyId } = req.body;
    
    // Get property details
    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }
    
    // Check if interest already exists
    const existingInterest = await Interest.findOne({
      where: {
        propertyId,
        tenantId: req.user.id
      }
    });
    
    if (existingInterest) {
      return res.status(400).json({ error: 'Interest already submitted' });
    }
    
    const interest = await Interest.create({
      id: `int-${Date.now()}`,
      propertyId,
      tenantId: req.user.id,
      tenantName: req.user.name,
      tenantEmail: req.user.email,
      ownerId: property.ownerId
    });
    
    res.status(201).json(interest);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create interest' });
  }
};

const getInterestsByOwner = async (req, res) => {
  try {
    const interests = await Interest.findAll({
      where: { ownerId: req.user.id },
      include: [{
        model: Property,
        as: 'interestProperty', // Fixed: Use the correct association name
        attributes: ['title', 'city', 'price']
      }],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(interests);
  } catch (error) {
    console.error('Error fetching owner interests:', error); // Added logging for debugging
    res.status(500).json({ error: 'Failed to fetch interests' });
  }
};

const getInterestsByTenant = async (req, res) => {
  try {
    const interests = await Interest.findAll({
      where: { tenantId: req.user.id },
      include: [{
        model: Property,
        as: 'interestProperty', // Fixed: Use the correct association name
        attributes: ['title', 'city', 'price']
      }],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(interests);
  } catch (error) {
    console.error('Error fetching tenant interests:', error); // Added logging for debugging
    res.status(500).json({ error: 'Failed to fetch interests' });
  }
};

const acceptInterest = async (req, res) => {
  try {
    const { id } = req.params;
    
    const interest = await Interest.findByPk(id);
    if (!interest) {
      return res.status(404).json({ error: 'Interest not found' });
    }
    
    // Check if user owns the property
    if (interest.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to accept this interest' });
    }
    
    interest.status = 'accepted';
    await interest.save();
    
    // Create chat
    const property = await Property.findByPk(interest.propertyId);
    const tenant = await User.findByPk(interest.tenantId);
    
    const chat = await Chat.create({
      id: `chat-${Date.now()}`,
      propertyId: interest.propertyId,
      propertyTitle: property.title,
      ownerId: interest.ownerId,
      ownerName: req.user.name,
      tenantId: interest.tenantId,
      tenantName: tenant.name,
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
      extensionRequested: false,
      clientAccepted: false,
      status: 'active'
    });
    
    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Failed to accept interest' });
  }
};

const rejectInterest = async (req, res) => {
  try {
    const { id } = req.params;
    
    const interest = await Interest.findByPk(id);
    if (!interest) {
      return res.status(404).json({ error: 'Interest not found' });
    }
    
    // Check if user owns the property
    if (interest.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to reject this interest' });
    }
    
    interest.status = 'rejected';
    await interest.save();
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reject interest' });
  }
};

module.exports = {
  createInterest,
  getInterestsByOwner,
  getInterestsByTenant,
  acceptInterest,
  rejectInterest
};