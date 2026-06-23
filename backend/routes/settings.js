const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const SiteSettings = require('../models/SiteSettings');

// ── @route  GET /api/settings
// ── @desc   Get global site settings (public)
router.get('/', asyncHandler(async (req, res) => {
  let settings = await SiteSettings.findOne({ singleton: 'config' });
  if (!settings) {
    settings = await SiteSettings.create({ singleton: 'config' });
  }
  res.json({ success: true, settings });
}));

// ── @route  PUT /api/settings
// ── @desc   Update global site settings (Admin only)
const { protect, authorize } = require('../middleware/auth');
router.put('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  let settings = await SiteSettings.findOne({ singleton: 'config' });
  if (!settings) {
    settings = await SiteSettings.create({ singleton: 'config' });
  }
  
  if (req.body.heroImages) {
    settings.heroImages = req.body.heroImages;
  }
  
  await settings.save();
  res.json({ success: true, settings });
}));

module.exports = router;
