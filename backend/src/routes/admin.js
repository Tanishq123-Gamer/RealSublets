const express = require('express');
const router = express.Router();
const { getStats, getUserById, getAllUsers, updateUserVerification, deleteUser } = require('../controllers/adminController');
const { authenticate, authorizeRole } = require('../middleware/auth');

// Admin routes
router.get('/stats', authenticate, authorizeRole('admin'), getStats);
router.get('/users', authenticate, authorizeRole('admin'), getAllUsers);
router.get('/users/:id', authenticate, authorizeRole('admin'), getUserById);
router.put('/users/:id/verify', authenticate, authorizeRole('admin'), updateUserVerification);
router.delete('/users/:id', authenticate, authorizeRole('admin'), deleteUser);

module.exports = router;