const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  // Sender Information
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    minlength: [2, 'Full name must be at least 2 characters long'],
    maxlength: [100, 'Full name cannot exceed 100 characters']
  },

  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },

  purpose: {
    type: String,
    required: [true, 'Purpose of contact is required'],
    enum: {
      values: [
        'General Inquiry',
        'Partnership Proposal',
        'Consulting / Advisory Request',
        'Speaking / Media Request',
        'Other'
      ],
      message: '{VALUE} is not a valid purpose'
    }
  },

  purposeDetail: {
    type: String,
    trim: true,
    maxlength: [200, 'Purpose detail cannot exceed 200 characters'],
    // Required only if purpose is "Other"
    validate: {
      validator: function(value) {
        if (this.purpose === 'Other' && (!value || value.trim().length === 0)) {
          return false;
        }
        return true;
      },
      message: 'Purpose detail is required when purpose is "Other"'
    }
  },

  organization: {
    type: String,
    trim: true,
    maxlength: [150, 'Organization name cannot exceed 150 characters']
  },

  phone: {
    type: String,
    trim: true,
    match: [/^[+]?[\d\s\-()]+$/, 'Please provide a valid phone number']
  },

  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    minlength: [10, 'Message must be at least 10 characters long'],
    maxlength: [5000, 'Message cannot exceed 5000 characters']
  },

  // File Attachment
  attachment: {
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    path: String,
    uploadedAt: Date
  },

  // Privacy Consent
  consentGiven: {
    type: Boolean,
    required: [true, 'Privacy consent is required'],
    validate: {
      validator: function(value) {
        return value === true;
      },
      message: 'You must consent to data storage and communication'
    }
  },

  // Status Management
  status: {
    type: String,
    enum: ['New', 'Responded', 'Archived'],
    default: 'New'
  },

  // Admin Response
  adminResponse: {
    type: String,
    trim: true
  },

  responseTimestamp: {
    type: Date
  },

  respondedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },

  // Internal Notes (not visible to sender)
  internalNotes: {
    type: String,
    trim: true
  },

  // Spam Protection
  ipAddress: String,
  userAgent: String,

  // Metadata
  isRead: {
    type: Boolean,
    default: false
  },

  readAt: Date,

  readBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  }

}, {
  timestamps: true // Automatically creates createdAt and updatedAt
});

// Indexes for better query performance
messageSchema.index({ email: 1 });
messageSchema.index({ status: 1 });
messageSchema.index({ createdAt: -1 });
messageSchema.index({ purpose: 1 });

// Method to mark message as read
messageSchema.methods.markAsRead = function(adminId) {
  this.isRead = true;
  this.readAt = new Date();
  this.readBy = adminId;
  return this.save();
};

// Method to add response
messageSchema.methods.addResponse = function(response, adminId) {
  this.adminResponse = response;
  this.responseTimestamp = new Date();
  this.respondedBy = adminId;
  this.status = 'Responded';
  return this.save();
};

// Static method to get statistics
messageSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const result = {
    total: 0,
    new: 0,
    responded: 0,
    archived: 0
  };

  stats.forEach(stat => {
    result.total += stat.count;
    if (stat._id === 'New') result.new = stat.count;
    if (stat._id === 'Responded') result.responded = stat.count;
    if (stat._id === 'Archived') result.archived = stat.count;
  });

  return result;
};

module.exports = mongoose.model('Message', messageSchema);
