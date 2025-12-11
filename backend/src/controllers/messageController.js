const { Message, Chat, Op } = require('../models');

const getMessagesByChatId = async (req, res) => {
  try {
    const { chatId } = req.params;
    
    // Check if chat exists and user has access
    const chat = await Chat.findByPk(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    
    if (chat.ownerId !== req.user.id && chat.tenantId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to access this chat' });
    }
    
    // Mark messages as read for the current user (except their own messages)
    await Message.update(
      { isRead: true, readAt: new Date() },
      {
        where: {
          chatId: chatId,
          senderId: { [Op.ne]: req.user.id },
          isRead: false
        }
      }
    );
    
    const messages = await Message.findAll({
      where: { chatId },
      order: [['createdAt', 'ASC']]
    });
    
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages', details: error.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { chatId, content } = req.body;
    
    // Check if chat exists and user has access
    const chat = await Chat.findByPk(chatId);
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    
    if (chat.ownerId !== req.user.id && chat.tenantId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to send messages in this chat' });
    }
    
    // Check if chat is still active
    if (chat.status !== 'active') {
      return res.status(400).json({ error: 'Cannot send messages in inactive chat' });
    }
    
    const message = await Message.create({
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      chatId,
      senderId: req.user.id,
      senderName: req.user.name,
      content
    });
    
    res.status(201).json(message);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message', details: error.message });
  }
};

// Get unread message count for a user
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get all chats for the user
    const chats = await Chat.findAll({
      where: {
        [Op.or]: [
          { ownerId: userId },
          { tenantId: userId }
        ]
      }
    });
    
    const chatIds = chats.map(chat => chat.id);
    
    // Count unread messages (messages not sent by the user)
    const unreadCount = await Message.count({
      where: {
        chatId: { [Op.in]: chatIds },
        senderId: { [Op.ne]: userId },
        isRead: false
      }
    });
    
    res.json({ unreadCount });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count', details: error.message });
  }
};

module.exports = {
  getMessagesByChatId,
  sendMessage,
  getUnreadCount
};