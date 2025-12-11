const express = require('express');
const router = express.Router();
const { 
  getMessagesByChatId,
  sendMessage,
  getUnreadCount
} = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');

// Protected routes
router.get('/:chatId', authenticate, getMessagesByChatId);
router.post('/', authenticate, sendMessage);
router.get('/unread/count', authenticate, getUnreadCount);

module.exports = router;