const express = require('express');
const router = express.Router();
const { 
  createInterest,
  getInterestsByOwner,
  getInterestsByTenant,
  acceptInterest,
  rejectInterest
} = require('../controllers/interestController');
const { authenticate } = require('../middleware/auth');

// Protected routes
router.post('/', authenticate, createInterest);
router.get('/owner', authenticate, getInterestsByOwner);
router.get('/tenant', authenticate, getInterestsByTenant);
router.post('/:id/accept', authenticate, acceptInterest);
router.post('/:id/reject', authenticate, rejectInterest);

module.exports = router;