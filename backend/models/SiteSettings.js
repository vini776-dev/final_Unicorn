const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema({
  // Only one document should exist for global settings
  singleton: {
    type: String,
    default: 'config',
    unique: true
  },
  heroImages: {
    type: [String],
    default: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1600&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=80'
    ]
  }
}, { timestamps: true });

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
