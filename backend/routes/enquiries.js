const express  = require('express');
const router   = express.Router();
const asyncHandler = require('express-async-handler');
const Enquiry  = require('../models/Enquiry');
const { protect, authorize } = require('../middleware/auth');

// ── @route  POST /api/enquiries
// ── @desc   Submit enquiry (public or logged-in)
// ── @access Public
router.post('/', asyncHandler(async (req, res) => {
  const { name, email, phone, message, intent, budget, area, property } = req.body;

  if (!name || !phone || !message) {
    res.status(400); throw new Error('Name, phone and message are required.');
  }

  const enquiry = await Enquiry.create({
    name, email, phone, message, intent, budget, area,
    property: property || null,
    user: req.user?._id || null,
  });

  res.status(201).json({ success: true, message: 'Enquiry submitted! We will contact you soon.', enquiry });
}));

// ── @route  GET /api/enquiries
// ── @desc   Get all enquiries (Admin) or agent's property enquiries
// ── @access Admin / Agent
router.get('/', protect, authorize('admin', 'agent'), asyncHandler(async (req, res) => {
  let enquiries;
  if (req.user.role === 'admin') {
    enquiries = await Enquiry.find()
      .populate('property', 'title locality')
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 });
  } else {
    // Agent sees enquiries on their properties only
    const { Property } = require('../models/Property');
    const myProps = await Property.find({ agent: req.user._id }).select('_id');
    const propIds = myProps.map(p => p._id);
    enquiries = await Enquiry.find({ property: { $in: propIds } })
      .populate('property', 'title locality')
      .sort({ createdAt: -1 });
  }
  res.json({ success: true, count: enquiries.length, enquiries });
}));

// ── @route  GET /api/enquiries/my
// ── @desc   Visitor's own enquiries
// ── @access Visitor (logged in)
router.get('/my', protect, asyncHandler(async (req, res) => {
  const enquiries = await Enquiry.find({ user: req.user._id })
    .populate('property', 'title locality price images')
    .sort({ createdAt: -1 });
  res.json({ success: true, enquiries });
}));

// ── @route  PATCH /api/enquiries/:id/status
// ── @desc   Update enquiry status
// ── @access Admin / Agent
router.patch('/:id/status', protect, authorize('admin', 'agent'), asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id, { status: req.body.status }, { new: true }
  );
  if (!enquiry) { res.status(404); throw new Error('Enquiry not found.'); }
  res.json({ success: true, enquiry });
}));

module.exports = router;
