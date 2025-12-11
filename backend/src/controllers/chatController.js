const { Chat, Message, ChatCloseRequest, Op } = require('../models');

const getChatsByUser = async (req, res) => {
  try {
    const chats = await Chat.findAll({
      where: {
        [Op.or]: [
          { ownerId: req.user.id },
          { tenantId: req.user.id }
        ]
      },
      order: [['createdAt', 'DESC']]
    });
    
    res.json(chats);
  } catch (error) {
    console.error('Error fetching chats:', error);
    res.status(500).json({ error: 'Failed to fetch chats', details: error.message });
  }
};

const getChatById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const chat = await Chat.findByPk(id);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    
    // Check if user is part of the chat
    if (chat.ownerId !== req.user.id && chat.tenantId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to access this chat' });
    }
    
    res.json(chat);
  } catch (error) {
    console.error('Error fetching chat:', error);
    res.status(500).json({ error: 'Failed to fetch chat', details: error.message });
  }
};

// Get chats by property ID
const getChatsByPropertyId = async (req, res) => {
  try {
    const { propertyId } = req.params;
    
    // Check if user is authorized (property owner or admin)
    // We'll implement authorization in the route
    
    const chats = await Chat.findAll({
      where: { propertyId },
      order: [['createdAt', 'DESC']]
    });
    
    res.json(chats);
  } catch (error) {
    console.error('Error fetching chats by property ID:', error);
    res.status(500).json({ error: 'Failed to fetch chats', details: error.message });
  }
};

const requestExtension = async (req, res) => {
  try {
    const { id } = req.params;
    
    const chat = await Chat.findByPk(id);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    
    // Check if user is the owner
    if (chat.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Only property owners can request extensions' });
    }
    
    chat.extensionRequested = true;
    await chat.save();
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error requesting extension:', error);
    res.status(500).json({ error: 'Failed to request extension', details: error.message });
  }
};

const acceptClient = async (req, res) => {
  try {
    const { id } = req.params;
    
    const chat = await Chat.findByPk(id);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    
    // Check if user is the owner
    if (chat.ownerId !== req.user.id) {
      return res.status(403).json({ error: 'Only property owners can accept clients' });
    }
    
    chat.clientAccepted = true;
    // Don't close the chat when accepting a client
    // chat.status = 'closed';
    await chat.save();
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error accepting client:', error);
    res.status(500).json({ error: 'Failed to accept client', details: error.message });
  }
};

// Request to close chat mutually
const requestCloseChat = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const chat = await Chat.findByPk(id);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    
    // Check if user is part of the chat
    if (chat.ownerId !== userId && chat.tenantId !== userId) {
      return res.status(403).json({ error: 'Not authorized to close this chat' });
    }
    
    // Determine user role in chat
    const userRole = chat.ownerId === userId ? 'owner' : 'tenant';
    
    // Check if there's already a pending close request from this user
    const existingRequest = await ChatCloseRequest.findOne({
      where: {
        chatId: id,
        requesterId: userId,
        status: 'pending'
      }
    });
    
    if (existingRequest) {
      return res.status(400).json({ error: 'Close request already exists' });
    }
    
    // Create close request
    const closeRequest = await ChatCloseRequest.create({
      id: `ccr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      chatId: id,
      requesterId: userId,
      requesterRole: userRole,
      acceptedByOwnerId: chat.ownerId === userId,
      acceptedByTenantId: chat.tenantId === userId,
      status: 'pending'
    });
    
    res.json(closeRequest);
  } catch (error) {
    console.error('Error requesting chat closure:', error);
    res.status(500).json({ error: 'Failed to request chat closure', details: error.message });
  }
};

// Accept a close request
const acceptCloseRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user.id;
    
    const closeRequest = await ChatCloseRequest.findByPk(requestId);
    if (!closeRequest) {
      return res.status(404).json({ error: 'Close request not found' });
    }
    
    // Check if the chat exists
    const chat = await Chat.findByPk(closeRequest.chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    
    // Check if user is part of the chat
    if (chat.ownerId !== userId && chat.tenantId !== userId) {
      return res.status(403).json({ error: 'Not authorized to accept this close request' });
    }
    
    // Check if user is not the requester
    if (closeRequest.requesterId === userId) {
      return res.status(400).json({ error: 'Cannot accept your own close request' });
    }
    
    // Update acceptance status
    if (chat.ownerId === userId) {
      closeRequest.acceptedByOwnerId = true;
    } else {
      closeRequest.acceptedByTenantId = true;
    }
    
    // Check if both parties have accepted
    if (closeRequest.acceptedByOwnerId && closeRequest.acceptedByTenantId) {
      closeRequest.status = 'accepted';
      chat.status = 'closed';
      await chat.save();
    }
    
    await closeRequest.save();
    
    res.json({ success: true, closeRequest });
  } catch (error) {
    console.error('Error accepting close request:', error);
    res.status(500).json({ error: 'Failed to accept close request', details: error.message });
  }
};

// Get close requests for a chat
const getCloseRequests = async (req, res) => {
  try {
    const { id } = req.params;
    
    const chat = await Chat.findByPk(id);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    
    // Check if user is part of the chat
    if (chat.ownerId !== req.user.id && chat.tenantId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to access this chat' });
    }
    
    const closeRequests = await ChatCloseRequest.findAll({
      where: { chatId: id },
      order: [['createdAt', 'DESC']]
    });
    
    res.json(closeRequests);
  } catch (error) {
    console.error('Error fetching close requests:', error);
    res.status(500).json({ error: 'Failed to fetch close requests', details: error.message });
  }
};

module.exports = {
  getChatsByUser,
  getChatById,
  getChatsByPropertyId,
  requestExtension,
  acceptClient,
  requestCloseChat,
  acceptCloseRequest,
  getCloseRequests
};
