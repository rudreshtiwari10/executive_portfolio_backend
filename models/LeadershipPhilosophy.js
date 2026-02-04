const mongoose = require('mongoose');

const leadershipPhilosophySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  icon: {
    type: String,
    trim: true,
    default: '💡'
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
leadershipPhilosophySchema.index({ displayOrder: 1, isActive: 1 });

const LeadershipPhilosophy = mongoose.model('LeadershipPhilosophy', leadershipPhilosophySchema);

module.exports = LeadershipPhilosophy;
