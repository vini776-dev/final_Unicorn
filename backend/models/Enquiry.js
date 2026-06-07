const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  // ── WHO SENT ──
  name:    { type: String, required: true, trim: true },
  email:   { type: String, trim: true, lowercase: true },
  phone:   { type: String, required: true, trim: true },

  // ── WHAT THEY WANT ──
  message:  { type: String, required: true },
  intent:   { type: String, enum: ['buy', 'rent', 'sell', 'visit', 'general'], default: 'general' },
  budget:   { type: String },
  area:     { type: String },

  // ── WHICH PROPERTY (optional) ──
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', default: null },

  // ── WHICH USER (if logged in) ──
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  // ── AGENT ASSIGNED ──
  assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  // ── STATUS ──
  status: {
    type: String,
    enum: ['new', 'read', 'replied', 'closed'],
    default: 'new',
  },

  // ── META ──
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Enquiry', enquirySchema);
