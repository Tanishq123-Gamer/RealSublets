const express = require('express');
const router = express.Router();
const { 
  getChatsByUser,
  getChatById,
  getChatsByPropertyId,
  requestExtension,
  acceptClient,
  requestCloseChat,
  acceptCloseRequest,
  getCloseRequests
} = require('../controllers/chatController');
const { authenticate, authorizeRole } = require('../middleware/auth');

// Protected routes
router.get('/', authenticate, getChatsByUser);
router.get('/:id', authenticate, getChatById);
router.get('/property/:propertyId', authenticate, getChatsByPropertyId);
router.post('/:id/request-extension', authenticate, requestExtension);
router.post('/:id/accept-client', authenticate, acceptClient);
router.post('/:id/request-close', authenticate, requestCloseChat);
router.post('/close-request/:requestId/accept', authenticate, acceptCloseRequest);
router.get('/:id/close-requests', authenticate, getCloseRequests);

module.exports = router;