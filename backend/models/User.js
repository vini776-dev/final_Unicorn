const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // ── BASIC INFO ──
  firstName:  { type: String, required: true, trim: true },
  lastName:   { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:      { type: String, trim: true }, // Optional for Google Auth
  password:   { type: String, minlength: 6, select: false }, // Optional for Google Auth
  googleId:   { type: String }, // To store Google ID

  // ── ROLE: visitor | agent | admin ──
  role: {
    type: String,
    enum: ['visitor', 'agent', 'admin'],
    default: 'visitor',
  },

  // ── AGENT SPECIFIC ──
  agencyName:  { type: String },
  reraLicense: { type: String },
  experience:  { type: Number },
  primaryArea: { type: String },
  isApproved:  { type: Boolean, default: false }, // Admin must approve agents

  // ── VISITOR SPECIFIC ──
  savedProperties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],

  // ── META ──
  isActive:  { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

// ── Hash password before saving ──
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Compare password method ──
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// ── Virtual: full name ──
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', userSchema);
