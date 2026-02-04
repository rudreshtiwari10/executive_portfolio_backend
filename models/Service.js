const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Service title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Service description is required'],
    trim: true
  },
  icon: {
    type: String,
    trim: true,
    default: '🚀'
  },
  features: [{
    type: String,
    trim: true
  }],
  category: {
    type: String,
    enum: ['consulting', 'technology', 'education', 'advisory', 'other'],
    default: 'other'
  },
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
serviceSchema.index({ displayOrder: 1, isActive: 1 });

const Service = mongoose.model('Service', serviceSchema);

module.exports = Service;
