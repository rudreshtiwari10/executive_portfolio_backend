const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  services: [{
    type: String
  }],
  websiteUrl: {
    type: String
  },
  logo: {
    type: String // URL to logo
  },
  geographicReach: [{
    type: String
  }],
  valueProposition: {
    type: String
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

module.exports = mongoose.model('Company', companySchema);
