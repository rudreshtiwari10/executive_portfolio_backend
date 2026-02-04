const mongoose = require('mongoose');

const globalPresenceSchema = new mongoose.Schema({
  country: {
    type: String,
    required: [true, 'Country name is required'],
    trim: true
  },
  region: {
    type: String,
    trim: true
  },
  flagEmoji: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  partnerships: [{
    type: String,
    trim: true
  }],
  displayOrder: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
globalPresenceSchema.index({ displayOrder: 1, isActive: 1 });

const GlobalPresence = mongoose.model('GlobalPresence', globalPresenceSchema);

module.exports = GlobalPresence;
