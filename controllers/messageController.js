const Message = require('../models/Message');
const { sendNewMessageNotification, sendMessageResponse } = require('../utils/emailService');
const path = require('path');
const fs = require('fs');

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================

/**
 * Submit a new message (PUBLIC)
 * POST /api/messages/submit
 */
exports.submitMessage = async (req, res) => {
  try {
    const {
      fullName,
      email,
      purpose,
      purposeDetail,
      organization,
      phone,
      message,
      consentGiven
    } = req.body;

    // Validate required fields
    if (!fullName || !email || !purpose || !message || !consentGiven) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate consent
    if (consentGiven !== 'true' && consentGiven !== true) {
      return res.status(400).json({
        success: false,
        message: 'You must consent to data storage and communication'
      });
    }

    // Prepare message data
    const messageData = {
      fullName,
      email,
      purpose,
      purposeDetail: purposeDetail || '',
      organization: organization || '',
      phone: phone || '',
      message,
      consentGiven: true,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('user-agent') || 'Unknown'
    };

    // Handle file attachment if present
    if (req.file) {
      messageData.attachment = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path,
        uploadedAt: new Date()
      };
    }

    // Create message in database
    const newMessage = await Message.create(messageData);

    // Send email notification to CEO (async, don't wait)
    sendNewMessageNotification(newMessage).catch(err => {
      console.error('Email notification failed:', err.message);
    });

    // Return success response (don't expose internal details)
    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully. We will get back to you soon.'
    });

  } catch (error) {
    console.error('Message submission error:', error);

    // Delete uploaded file if there was an error
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: errors[0] || 'Validation failed'
      });
    }

    res.status(500).json({
      success: false,
      message: 'An error occurred while submitting your message. Please try again.'
    });
  }
};

// ==========================================
// ADMIN ENDPOINTS (Protected)
// ==========================================

/**
 * Get all messages with filters (ADMIN)
 * GET /api/messages/admin/all
 */
exports.getAllMessages = async (req, res) => {
  try {
    const { status, search, sortBy = '-createdAt', page = 1, limit = 20 } = req.query;

    // Build query
    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { purpose: { $regex: search, $options: 'i' } },
        { organization: { $regex: search, $options: 'i' } }
      ];
    }

    // Execute query with pagination
    const messages = await Message.find(query)
      .sort(sortBy)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('respondedBy', 'username')
      .populate('readBy', 'username')
      .select('-ipAddress -userAgent'); // Don't expose these to frontend

    // Get total count for pagination
    const count = await Message.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        messages,
        totalPages: Math.ceil(count / limit),
        currentPage: Number(page),
        total: count
      }
    });

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching messages',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get message statistics (ADMIN)
 * GET /api/messages/admin/stats
 */
exports.getMessageStats = async (req, res) => {
  try {
    const stats = await Message.getStats();

    res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get single message by ID (ADMIN)
 * GET /api/messages/admin/:id
 */
exports.getMessageById = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('respondedBy', 'username email')
      .populate('readBy', 'username');

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Mark as read if not already read
    if (!message.isRead) {
      await message.markAsRead(req.admin._id);
    }

    res.status(200).json({
      success: true,
      data: message
    });

  } catch (error) {
    console.error('Get message by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching message',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Respond to a message (ADMIN)
 * POST /api/messages/admin/:id/respond
 */
exports.respondToMessage = async (req, res) => {
  try {
    const { response } = req.body;

    if (!response || response.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Response message is required'
      });
    }

    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Add response
    await message.addResponse(response, req.admin._id);

    // Send email response to user (async)
    sendMessageResponse(message, response).catch(err => {
      console.error('Email response failed:', err.message);
    });

    // Populate admin info before sending response
    await message.populate('respondedBy', 'username email');

    res.status(200).json({
      success: true,
      message: 'Response sent successfully',
      data: message
    });

  } catch (error) {
    console.error('Respond to message error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending response',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Update message status (ADMIN)
 * PUT /api/messages/admin/:id/status
 */
exports.updateMessageStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['New', 'Responded', 'Archived'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('respondedBy', 'username');

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Status updated successfully',
      data: message
    });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Add/Update internal notes (ADMIN)
 * PUT /api/messages/admin/:id/notes
 */
exports.updateInternalNotes = async (req, res) => {
  try {
    const { notes } = req.body;

    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { internalNotes: notes || '' },
      { new: true, runValidators: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Notes updated successfully',
      data: message
    });

  } catch (error) {
    console.error('Update notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating notes',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Delete a message (ADMIN)
 * DELETE /api/messages/admin/:id
 */
exports.deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Delete associated file if exists
    if (message.attachment && message.attachment.path) {
      try {
        if (fs.existsSync(message.attachment.path)) {
          fs.unlinkSync(message.attachment.path);
        }
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }

    // Delete message
    await message.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting message',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Download message attachment (ADMIN)
 * GET /api/messages/admin/:id/download
 */
exports.downloadAttachment = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    if (!message.attachment || !message.attachment.path) {
      return res.status(404).json({
        success: false,
        message: 'No attachment found'
      });
    }

    const filePath = message.attachment.path;

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Attachment file not found on server'
      });
    }

    // Set headers and send file
    res.setHeader('Content-Type', message.attachment.mimetype);
    res.setHeader('Content-Disposition', `attachment; filename="${message.attachment.originalName}"`);
    res.download(filePath, message.attachment.originalName);

  } catch (error) {
    console.error('Download attachment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading attachment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
