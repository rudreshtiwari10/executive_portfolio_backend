const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  login,
  verifyToken,
  getProfile,
  updateProfile,
  changePassword,
  logout
} = require('../controllers/authController');

// Public routes (but hidden from frontend UI)
router.post('/login', login);

// Protected routes (require authentication)
router.get('/verify', authenticate, verifyToken);
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/change-password', authenticate, changePassword);
router.post('/logout', authenticate, logout);

module.exports = router;
