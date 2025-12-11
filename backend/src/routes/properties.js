const express = require('express');
const router = express.Router();
const { 
  getAllProperties,
  getVerifiedProperties,
  getPropertyById,
  getPropertiesByOwner,
  getPropertiesByTenant,
  createProperty,
  requestVerification,
  updateVerificationStatus,
  getPendingVerifications,
  deleteProperty  // Import the new function
} = require('../controllers/propertyController');
const { authenticate, authorizeRole } = require('../middleware/auth');

// Public routes
router.get('/', getAllProperties);
router.get('/verified', getVerifiedProperties);
router.get('/:id', getPropertyById);

// Protected routes
router.get('/owner/:ownerId', getPropertiesByOwner);
router.get('/tenant/:tenantId', getPropertiesByTenant);
router.post('/', authenticate, createProperty);
router.post('/:id/request-verification', authenticate, requestVerification);

// Admin routes
router.put('/:id/verification-status', authenticate, authorizeRole('admin'), updateVerificationStatus);
router.delete('/:id', authenticate, authorizeRole('admin'), deleteProperty);  // Add delete route
router.get('/admin/pending-verifications', authenticate, authorizeRole('admin'), getPendingVerifications);

module.exports = router;