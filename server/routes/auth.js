const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { authLimiter, profileLimiter } = require('../middleware/rateLimiter');
const {
  register,
  login,
  getMe,
  updateProfile
} = require('../controllers/authController');

/**
 * Authentication & Profile Routes
 * Handled via authController
 */

// POST /api/auth/register - Register new user account
router.post('/register', authLimiter, register);

// POST /api/auth/login - Authenticate credentials & generate JWT
router.post('/login', authLimiter, login);

// GET /api/auth/me - Retrieve current authenticated user profile
router.get('/me', authMiddleware, getMe);

// PUT /api/auth/profile - Update user profile (displayName, avatarColor, interests)
router.put('/profile', authMiddleware, profileLimiter, updateProfile);

module.exports = router;
