const express  = require('express');
const router   = express.Router();
const asyncHandler = require('express-async-handler');
const User     = require('../models/User');
const Property = require('../models/Property');
const Enquiry  = require('../models/Enquiry');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require login + admin role
router.use(protect, authorize('admin'));

// ── @route  GET /api/admin/stats
// ── @desc   Dashboard overview stats
router.get('/stats', asyncHandler(async (req, res) => {
  const [totalProps, activeProps, pendingProps,
         totalUsers, totalAgents, totalEnquiries, newEnquiries] = await Promise.all([
    Property.countDocuments(),
    Property.countDocuments({ status: 'active' }),
    Property.countDocuments({ status: 'pending' }),
    User.countDocuments({ role: 'visitor' }),
    User.countDocuments({ role: 'agent' }),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'new' }),
  ]);

  res.json({
    success: true,
    stats: { totalProps, activeProps, pendingProps, totalUsers, totalAgents, totalEnquiries, newEnquiries },
  });
}));

// ── @route  GET /api/admin/users
// ── @desc   Get all users
router.get('/users', asyncHandler(async (req, res) => {
  const { role } = req.query;
  const query = role ? { role } : {};
  const users = await User.find(query).sort({ createdAt: -1 });
  res.json({ success: true, users });
}));

// ── @route  PATCH /api/admin/users/:id/approve
// ── @desc   Approve or deactivate agent
router.patch('/users/:id/approve', asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isApproved: req.body.isApproved },
    { new: true }
  );
  if (!user) { res.status(404); throw new Error('User not found.'); }
  res.json({ success: true, message: `Agent ${req.body.isApproved ? 'approved' : 'suspended'}.`, user });
}));

// ── @route  DELETE /api/admin/users/:id
router.delete('/users/:id', asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found.'); }
  if (user.role === 'admin') { res.status(400); throw new Error('Cannot delete admin account.'); }
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted.' });
}));

// ── @route  GET /api/admin/properties
// ── @desc   Get ALL properties (including pending)
router.get('/properties', asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = status ? { status } : {};
  const properties = await Property.find(query)
    .populate('agent', 'firstName lastName phone agencyName')
    .sort({ createdAt: -1 });
  res.json({ success: true, properties });
}));

// ── @route  PATCH /api/admin/properties/:id/feature
// ── @desc   Toggle featured
router.patch('/properties/:id/feature', asyncHandler(async (req, res) => {
  const prop = await Property.findById(req.params.id);
  if (!prop) { res.status(404); throw new Error('Not found.'); }
  prop.isFeatured = !prop.isFeatured;
  await prop.save();
  res.json({ success: true, message: `Property ${prop.isFeatured ? 'featured' : 'unfeatured'}.` });
}));

// ── @route  PUT /api/admin/settings
// ── @desc   Update global settings
router.put('/settings', asyncHandler(async (req, res) => {
  const SiteSettings = require('../models/SiteSettings');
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
