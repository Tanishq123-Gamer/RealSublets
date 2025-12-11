const { Property, User, Chat } = require('../models');

const getAllProperties = async (req, res) => {
  try {
    const properties = await Property.findAll({
      order: [['createdAt', 'DESC']]
    });
    
    // Add owner verification status to each property
    const propertiesWithOwnerStatus = await Promise.all(properties.map(async (property) => {
      const owner = await User.findByPk(property.ownerId, {
        attributes: ['verified']
      });
      
      return {
        ...property.toJSON(),
        ownerVerified: owner ? owner.verified : false
      };
    }));
    
    res.json(propertiesWithOwnerStatus);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
};

const getVerifiedProperties = async (req, res) => {
  try {
    const properties = await Property.findAll({
      where: { verified: true },
      order: [['createdAt', 'DESC']]
    });
    
    // Add owner verification status and assignment status to each property
    const propertiesWithOwnerStatus = await Promise.all(properties.map(async (property) => {
      const owner = await User.findByPk(property.ownerId, {
        attributes: ['verified']
      });
      
      // Check if property is assigned to a tenant (has a closed chat)
      const closedChat = await Chat.findOne({
        where: { 
          propertyId: property.id, 
          status: 'closed' 
        }
      });
      
      return {
        ...property.toJSON(),
        ownerVerified: owner ? owner.verified : false,
        assignedToTenant: !!closedChat
      };
    }));
    
    res.json(propertiesWithOwnerStatus);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch verified properties' });
  }
};

const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find property and include owner information
    const property = await Property.findByPk(id);
    
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }
    
    // Get owner details to check verification status
    const owner = await User.findByPk(property.ownerId, {
      attributes: ['verified']
    });
    
    // Add owner verification status to property object
    const propertyWithOwnerStatus = {
      ...property.toJSON(),
      ownerVerified: owner ? owner.verified : false
    };
    
    res.json(propertyWithOwnerStatus);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch property' });
  }
};

const getPropertiesByOwner = async (req, res) => {
  try {
    const { ownerId } = req.params;
    const properties = await Property.findAll({
      where: { ownerId },
      order: [['createdAt', 'DESC']]
    });
    
    // Add owner verification status to each property
    const propertiesWithOwnerStatus = await Promise.all(properties.map(async (property) => {
      const owner = await User.findByPk(property.ownerId, {
        attributes: ['verified']
      });
      
      return {
        ...property.toJSON(),
        ownerVerified: owner ? owner.verified : false
      };
    }));
    
    res.json(propertiesWithOwnerStatus);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
};

const createProperty = async (req, res) => {
  try {
    // Check if user is verified (except for admin accounts)
    if (!req.user.verified && req.user.role !== 'admin') {
      return res.status(401).json({ error: 'Please verify your email before adding properties' });
    }
    
    const { ownerId, ownerName, title, description, address, city, price, bedrooms, bathrooms, area, images } = req.body;
    
    // Validate image count
    if (images && images.length > 5) {
      return res.status(400).json({ error: 'Maximum of 5 images allowed' });
    }
    
    // Validate image sizes (each image should be less than 5MB when base64 encoded)
    if (images) {
      for (const image of images) {
        // Base64 encoded image size check (approximate 5MB limit)
        if (image && image.length > 7 * 1024 * 1024) { // ~5MB when decoded
          return res.status(400).json({ error: 'Each image must be smaller than 5MB' });
        }
      }
    }
    
    // Validate owner exists
    const owner = await User.findByPk(ownerId);
    if (!owner) {
      return res.status(404).json({ error: 'Owner not found' });
    }
    
    const property = await Property.create({
      id: `prop-${Date.now()}`,
      ownerId,
      ownerName,
      title,
      description,
      address,
      city,
      price,
      bedrooms,
      bathrooms,
      area,
      images,
      verified: false,
      verificationStatus: 'pending'
    });
    
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create property' });
  }
};

const requestVerification = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findByPk(id);
    
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }
    
    // Only owner can request verification
    if (property.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to request verification for this property' });
    }
    
    property.verificationStatus = 'pending';
    await property.save();
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to request verification' });
  }
};

const updateVerificationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    // Only admins can update verification status
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can update verification status' });
    }
    
    const property = await Property.findByPk(id);
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }
    
    property.verificationStatus = status;
    property.verified = status === 'approved';
    await property.save();
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update verification status' });
  }
};

const getPendingVerifications = async (req, res) => {
  try {
    // Only admins can view pending verifications
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can view pending verifications' });
    }
    
    const properties = await Property.findAll({
      where: { verificationStatus: 'pending' },
      order: [['createdAt', 'DESC']]
    });
    
    res.json(properties);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pending verifications' });
  }
};

// New delete property function
const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Only admins can delete properties
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can delete properties' });
    }
    
    const property = await Property.findByPk(id);
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }
    
    // Delete the property
    await property.destroy();
    
    res.json({ success: true, message: 'Property deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete property' });
  }
};

// Get properties assigned to a tenant (where tenant has a closed chat)
const getPropertiesByTenant = async (req, res) => {
  try {
    const { tenantId } = req.params;
    
    // Find properties where the tenant has a closed chat
    // First, get the chat records
    const chats = await Chat.findAll({
      where: { 
        tenantId: tenantId,
        status: 'closed'
      },
      attributes: ['propertyId'] // Only get the property IDs
    });
    
    // Extract property IDs
    const propertyIds = chats.map(chat => chat.propertyId);
    
    // If no properties found, return empty array
    if (propertyIds.length === 0) {
      return res.json([]);
    }
    
    // Get the actual properties
    const properties = await Property.findAll({
      where: {
        id: propertyIds
      }
    });
    
    // Add owner verification status to each property
    const propertiesWithOwnerStatus = await Promise.all(properties.map(async (property) => {
      const owner = await User.findByPk(property.ownerId, {
        attributes: ['verified']
      });
      
      // Since we know these properties are assigned to the tenant (they have closed chats),
      // we can set assignedToTenant to true
      return {
        ...property.toJSON(),
        ownerVerified: owner ? owner.verified : false,
        assignedToTenant: true
      };
    }));
    
    res.json(propertiesWithOwnerStatus);
  } catch (error) {
    console.error('Error fetching properties by tenant:', error);
    res.status(500).json({ error: 'Failed to fetch properties', details: error.message });
  }
};

module.exports = {
  getAllProperties,
  getVerifiedProperties,
  getPropertyById,
  getPropertiesByOwner,
  getPropertiesByTenant,
  createProperty,
  requestVerification,
  updateVerificationStatus,
  getPendingVerifications,
  deleteProperty  // Export the new function
};