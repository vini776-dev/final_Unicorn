const express  = require('express');
const router   = express.Router();
const asyncHandler = require('express-async-handler');
const Property = require('../models/Property');
const { protect, authorize } = require('../middleware/auth');

// ── @route  GET /api/properties
// ── @desc   Get all ACTIVE properties with filters
// ── @access Public
router.get('/', asyncHandler(async (req, res) => {
  const {
    listingType, propertyType, locality, bhk,
    minPrice, maxPrice, minArea, maxArea,
    amenities, possession, isFeatured,
    sort, page = 1, limit = 12,
  } = req.query;

  const query = { status: 'active' };

  if (listingType)  query.listingType  = listingType;
  if (propertyType) query.propertyType = propertyType;
  if (locality)     query.locality     = { $in: locality.split(',') };
  if (bhk)          query.bhk          = Number(bhk);
  if (isFeatured)   query.isFeatured   = true;
  if (possession)   query.possession   = possession;
  if (amenities)    query.amenities    = { $all: amenities.split(',') };

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (minArea || maxArea) {
    query.area = {};
    if (minArea) query.area.$gte = Number(minArea);
    if (maxArea) query.area.$lte = Number(maxArea);
  }

  // Sorting
  let sortObj = { createdAt: -1 };
  if (sort === 'price-low')  sortObj = { price:  1 };
  if (sort === 'price-high') sortObj = { price: -1 };
  if (sort === 'area')       sortObj = { area:  -1 };

  const skip  = (Number(page) - 1) * Number(limit);
  const total = await Property.countDocuments(query);

  const properties = await Property.find(query)
    .populate('agent', 'firstName lastName phone agencyName')
    .sort(sortObj)
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    properties,
  });
}));

// ── @route  GET /api/properties/featured
// ── @access Public
router.get('/featured', asyncHandler(async (req, res) => {
  const properties = await Property.find({ status: 'active', isFeatured: true })
    .populate('agent', 'firstName lastName phone')
    .limit(6);
  res.json({ success: true, properties });
}));

// ── @route  GET /api/properties/:id
// ── @access Public
router.get('/:id', asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id)
    .populate('agent', 'firstName lastName phone agencyName reraLicense');
  if (!property) { res.status(404); throw new Error('Property not found.'); }

  // Increment view count
  property.views += 1;
  await property.save();

  res.json({ success: true, property });
}));

// ── @route  POST /api/properties
// ── @desc   Create property (agent or admin)
// ── @access Private — Agent, Admin
router.post('/', protect, authorize('agent', 'admin'), asyncHandler(async (req, res) => {
  const property = await Property.create({
    ...req.body,
    agent: req.user._id,
    status: req.user.role === 'admin' ? 'active' : 'pending', // Admin auto-approve
  });
  res.status(201).json({ success: true, message: 'Property submitted for review.', property });
}));

// ── @route  PUT /api/properties/:id
// ── @desc   Update property
// ── @access Private — Owner Agent or Admin
router.put('/:id', protect, authorize('agent', 'admin'), asyncHandler(async (req, res) => {
  let property = await Property.findById(req.params.id);
  if (!property) { res.status(404); throw new Error('Property not found.'); }

  // Agent can only edit own properties
  if (req.user.role === 'agent' && property.agent.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized to edit this property.');
  }

  property = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json({ success: true, message: 'Property updated.', property });
}));

// ── @route  DELETE /api/properties/:id
// ── @access Private — Owner Agent or Admin
router.delete('/:id', protect, authorize('agent', 'admin'), asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) { res.status(404); throw new Error('Property not found.'); }

  if (req.user.role === 'agent' && property.agent.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized.');
  }

  await property.deleteOne();
  res.json({ success: true, message: 'Property deleted.' });
}));

// ── @route  PATCH /api/properties/:id/approve
// ── @desc   Approve or reject property
// ── @access Admin only
router.patch('/:id/approve', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const { status } = req.body; // 'active' or 'rejected'
  const property = await Property.findByIdAndUpdate(
    req.params.id, { status }, { new: true }
  );
  if (!property) { res.status(404); throw new Error('Property not found.'); }
  res.json({ success: true, message: `Property ${status}.`, property });
}));

// ── @route  GET /api/properties/agent/my
// ── @desc   Agent's own listings
// ── @access Agent
router.get('/agent/my', protect, authorize('agent', 'admin'), asyncHandler(async (req, res) => {
  const properties = await Property.find({ agent: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, properties });
}));

module.exports = router;
