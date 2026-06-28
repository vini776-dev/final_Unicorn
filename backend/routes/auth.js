const express = require('express');
const router  = express.Router();
const asyncHandler = require('express-async-handler');
const jwt  = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ── Generate JWT Token ──
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// ── @route  POST /api/auth/register
// ── @desc   Register new user (visitor or agent)
// ── @access Public
router.post('/register', asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phone, password, role,
          agencyName, reraLicense, experience, primaryArea } = req.body;

  // Check existing
  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('Email already registered.');
  }

  // Only visitor or agent can self-register
  const allowedRoles = ['visitor', 'agent'];
  const userRole = allowedRoles.includes(role) ? role : 'visitor';

  const user = await User.create({
    firstName, lastName, email, phone, password,
    role: userRole,
    // Agent fields
    ...(userRole === 'agent' && { agencyName, reraLicense, experience, primaryArea }),
  });

  res.status(201).json({
    success: true,
    message: userRole === 'agent'
      ? 'Agent registered! Awaiting admin approval.'
      : 'Account created successfully!',
    token: userRole === 'agent' ? null : generateToken(user._id),
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isApproved: user.isApproved,
    },
  });
}));

// ── @route  POST /api/auth/login
// ── @desc   Login user (all 3 roles)
// ── @access Public
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password.');
  }

  // Find user + include password
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    res.status(401);
    throw new Error('Invalid email or password.');
  }

  // Check password
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    res.status(401);
    throw new Error('Invalid email or password.');
  }

  // Role mismatch check
  if (role && user.role !== role) {
    res.status(403);
    throw new Error(`This account is registered as ${user.role}, not ${role}.`);
  }

  // Agent must be approved
  if (user.role === 'agent' && !user.isApproved) {
    res.status(403);
    throw new Error('Your agent account is pending admin approval. Please wait.');
  }

  // Inactive check
  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account has been deactivated. Contact admin.');
  }

  res.json({
    success: true,
    token: generateToken(user._id),
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isApproved: user.isApproved,
    },
  });
}));

// ── @route  GET /api/auth/me
// ── @desc   Get logged in user profile
// ── @access Private
router.get('/me', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedProperties', 'title price locality images');
  res.json({ success: true, user });
}));

// ── @route  PUT /api/auth/profile
// ── @desc   Update profile
// ── @access Private
router.put('/profile', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) { res.status(404); throw new Error('User not found.'); }

  const { firstName, lastName, phone, agencyName, primaryArea } = req.body;
  if (firstName) user.firstName = firstName;
  if (lastName)  user.lastName  = lastName;
  if (phone)     user.phone     = phone;
  if (agencyName && user.role === 'agent') user.agencyName = agencyName;
  if (primaryArea && user.role === 'agent') user.primaryArea = primaryArea;

  // Update password if provided
  if (req.body.password) {
    user.password = req.body.password;
  }

  const updated = await user.save();
  res.json({
    success: true,
    message: 'Profile updated.',
    user: { _id: updated._id, firstName: updated.firstName, lastName: updated.lastName, email: updated.email, phone: updated.phone, role: updated.role },
  });
}));

// ── @route  POST /api/auth/google
// ── @desc   Google Sign In / Sign Up
// ── @access Public
router.post('/google', asyncHandler(async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    res.status(400); throw new Error('Missing Google credential.');
  }

  // Verify the Google JWT token
  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  
  const payload = ticket.getPayload();
  const { sub: googleId, email, given_name: firstName, family_name: lastName } = payload;

  // Check if user already exists
  let user = await User.findOne({ email });

  if (!user) {
    // If not, create a new visitor user
    user = await User.create({
      firstName,
      lastName: lastName || ' ',
      email,
      googleId,
      role: 'visitor',
      isApproved: true, // Visitors don't need approval
    });
  } else if (!user.googleId) {
    // If user exists but no googleId (signed up via normal form), link it
    user.googleId = googleId;
    await user.save();
  }

  if (user.role === 'agent' && !user.isApproved) {
    res.status(403); throw new Error('Your agent account is pending admin approval.');
  }

  res.status(200).json({
    success: true,
    message: 'Google login successful',
    token: generateToken(user._id),
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isApproved: user.isApproved,
    },
  });
}));

module.exports = router;
