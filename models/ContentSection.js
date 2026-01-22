const mongoose = require('mongoose');

// Flexible content model for various sections
const contentSectionSchema = new mongoose.Schema({
  sectionKey: {
    type: String,
    required: true,
    unique: true // e.g., 'leadership-philosophy', 'global-presence', 'services'
  },
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String
  },
  content: {
    type: mongoose.Schema.Types.Mixed // Can store any structure
  },
  order: {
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

module.exports = mongoose.model('ContentSection', contentSectionSchema);
