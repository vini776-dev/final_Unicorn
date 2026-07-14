const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  // ── BASIC ──
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },

  // ── TYPE ──
  listingType:  { type: String, enum: ['buy', 'rent', 'sell'], required: true },
  propertyType: {
    type: String,
    enum: ['flat', 'house', 'plot', 'shop', 'villa', 'rowhouse'],
    required: true,
  },

  // ── PRICE ──
  price:    { type: Number, required: true },
  priceUnit:{ type: String, enum: ['total', 'perMonth', 'perSqFt'], default: 'total' },

  // ── SIZE ──
  area:     { type: Number }, // sq.ft
  bhk:      { type: Number }, // 0 = N/A (for plots)
  bedrooms: { type: Number },
  bathrooms:{ type: Number },
  floor:    { type: String },
  totalFloors: { type: Number },
  facing:   { type: String },
  parking:  { type: Number, default: 0 },

  // ── LOCATION ──
  locality: {
    type: String,
    enum: [
      'Vasai East', 'Vasai West',
      'Virar East', 'Virar West',
      'Nalasopara East', 'Nalasopara West',
      'Arnala', 'Agashi', 'Pelhar', 'Nallasopara'
    ],
    required: true,
  },
  address:   { type: String },
  landmark:  { type: String },
  mapLink:   { type: String },

  // ── IMAGES ──
  images: [
    {
      url:       { type: String },
      publicId:  { type: String }, // Cloudinary public_id for deletion
    }
  ],

  // ── AMENITIES ──
  amenities: [{ type: String }], // Array of strings (e.g. 'Car Parking', 'Garden', 'Power Backup', etc.)

  // ── LEGAL ──
  reraNumber:    { type: String },
  isReraApproved:{ type: Boolean, default: false },
  ageOfProperty: { type: String },
  possession:    { type: String, enum: ['ready', 'under_construction', 'new'], default: 'ready' },
  possessionDate:{ type: String }, // e.g. "Nov '26"
  totalUnits:    { type: Number },

  // ── FLOOR PLAN ──
  floorPlanImage: { type: String },

  // ── NEIGHBOURHOOD ──
  nearbyPlaces: [
    {
      type: { type: String }, // e.g., 'School', 'Hospital', 'Mall'
      name: { type: String },
      distance: { type: String } // e.g., '1.5 km'
    }
  ],

  // ── OWNERSHIP ──
  agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // ── STATUS ──
  status: {
    type: String,
    enum: ['pending', 'active', 'sold', 'rented', 'rejected'],
    default: 'pending', // Admin must approve
  },

  // ── STATS ──
  views:    { type: Number, default: 0 },
  enquiries:{ type: Number, default: 0 },

  // ── META ──
  isFeatured: { type: Boolean, default: false },
  createdAt:  { type: Date, default: Date.now },
  updatedAt:  { type: Date, default: Date.now },
});

// ── Update updatedAt on save ──
propertySchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

// ── Index for fast search ──
propertySchema.index({ locality: 1, listingType: 1, price: 1 });
propertySchema.index({ status: 1 });

module.exports = mongoose.model('Property', propertySchema);
