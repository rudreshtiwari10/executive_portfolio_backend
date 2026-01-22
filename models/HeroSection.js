const mongoose = require('mongoose');

const heroSectionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    default: 'Abhishek Singh'
  },
  primaryRole: {
    type: String,
    required: true,
    default: 'Founder & CEO'
  },
  positioningLine: {
    type: String,
    required: true,
    default: 'Founder & CEO driving global growth through technology, education, and strategic consulting.'
  },
  companies: [{
    name: String,
    role: String
  }],
  ctaButtons: [{
    text: String,
    link: String,
    type: {
      type: String,
      enum: ['primary', 'secondary']
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Only allow one hero section
heroSectionSchema.index({ isActive: 1 }, { unique: true, partialFilterExpression: { isActive: true } });

module.exports = mongoose.model('HeroSection', heroSectionSchema);
