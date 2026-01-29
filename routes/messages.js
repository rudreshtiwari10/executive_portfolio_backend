const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const { messageSubmissionLimiter } = require('../middleware/rateLimiter');

// ==========================================
// PUBLIC ROUTES
// ==========================================

/**
 * Submit a new message
 * POST /api/messages/submit
 * Rate limited to 3 submissions per hour per IP
 * Accepts multipart/form-data with optional file attachment
 */
router.post(
  '/submit',
  messageSubmissionLimiter,
  upload.single('attachment'),
  handleUploadError,
  messageController.submitMessage
);

// ==========================================
// ADMIN ROUTES (Protected)
// ==========================================

/**
 * Get message statistics
 * GET /api/messages/admin/stats
 */
router.get('/admin/stats', authenticate, messageController.getMessageStats);

/**
 * Get all messages with filters and pagination
 * GET /api/messages/admin/all
 * Query params: status, search, sortBy, page, limit
 */
router.get('/admin/all', authenticate, messageController.getAllMessages);

/**
 * Get single message by ID
 * GET /api/messages/admin/:id
 */
router.get('/admin/:id', authenticate, messageController.getMessageById);

/**
 * Download message attachment
 * GET /api/messages/admin/:id/download
 */
router.get('/admin/:id/download', authenticate, messageController.downloadAttachment);

/**
 * Respond to a message
 * POST /api/messages/admin/:id/respond
 * Body: { response: "..." }
 */
router.post('/admin/:id/respond', authenticate, messageController.respondToMessage);

/**
 * Update message status
 * PUT /api/messages/admin/:id/status
 * Body: { status: "New" | "Responded" | "Archived" }
 */
router.put('/admin/:id/status', authenticate, messageController.updateMessageStatus);

/**
 * Add/Update internal notes
 * PUT /api/messages/admin/:id/notes
 * Body: { notes: "..." }
 */
router.put('/admin/:id/notes', authenticate, messageController.updateInternalNotes);

/**
 * Delete a message
 * DELETE /api/messages/admin/:id
 */
router.delete('/admin/:id', authenticate, messageController.deleteMessage);

module.exports = router;
