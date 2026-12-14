const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

// Helper to check MongoDB connection status
const isMongoConnected = () => mongoose.connection.readyState === 1;

// Helper to sign JWT tokens
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'your_jwt_secret';
  return jwt.sign({ id: userId }, secret, { expiresIn: '7d' });
};

// Curated avatar colors
const AVATAR_COLORS = ['#7566F5', '#3B82F6', '#10B981', '#EC4899', '#F59E0B', '#8B5CF6'];

/**
 * Register a new user account
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connection is currently unavailable. Please check MongoDB connection status.'
      });
    }

    const { username, email, password, displayName, interests } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    // Check for existing email
    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    // Check for existing username
    const existingUsername = await User.findOne({ username: cleanUsername });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        message: 'This username is already taken. Please choose another.'
      });
    }

    // Generate avatar initials
    const nameForInitials = (displayName || username).trim();
    const initials = nameForInitials
      .split(' ')
      .filter(p => p.length > 0)
      .map(p => p[0].toUpperCase())
      .slice(0, 2)
      .join('') || 'PS';

    const chosenColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const user = new User({
      username: cleanUsername,
      email: cleanEmail,
      password,
      displayName: (displayName && displayName.trim()) || username,
      interests: Array.isArray(interests) && interests.length > 0 ? interests : ['Gaming', 'Technology', 'Music'],
      avatarInitials: initials,
      avatarColor: chosenColor
    });

    await user.save();

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: user.toClientJSON()
    });
  } catch (error) {
    console.error('[authController.register] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration.'
    });
  }
};

/**
 * Authenticate user credentials
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connection is currently unavailable. Please check MongoDB connection status.'
      });
    }

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: user.toClientJSON()
    });
  } catch (error) {
    console.error('[authController.login] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during login.'
    });
  }
};

/**
 * Return authenticated user's profile
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: req.user.toClientJSON()
    });
  } catch (error) {
    console.error('[authController.getMe] Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving user profile.'
    });
  }
};

/**
 * Update authenticated user's profile details
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res) => {
  try {
    const { displayName, avatarColor, interests } = req.body;
    const user = req.user;

    if (displayName && displayName.trim()) {
      user.displayName = displayName.trim();
      // Recompute avatar initials
      const initials = user.displayName
        .split(' ')
        .filter((p) => p.length > 0)
        .map((p) => p[0].toUpperCase())
        .slice(0, 2)
        .join('');
      if (initials) {
        user.avatarInitials = initials;
      }
    }

    if (avatarColor) {
      user.avatarColor = avatarColor;
    }

    if (Array.isArray(interests) && interests.length > 0) {
      user.interests = interests;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toClientJSON()
    });
  } catch (error) {
    console.error('[authController.updateProfile] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating profile.'
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile
};
