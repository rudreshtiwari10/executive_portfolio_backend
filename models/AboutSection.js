const mongoose = require('mongoose');

const aboutSectionSchema = new mongoose.Schema({
  title: {
    type: String,
    default: 'About'
  },
  biography: {
    type: String,
    required: true
  },
  education: [{
    degree: String,
    field: String,
    institution: String,
    year: String
  }],
  highlights: [{
    type: String
  }],
  profileImage: {
    type: String // URL to image
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('AboutSection', aboutSectionSchema);
