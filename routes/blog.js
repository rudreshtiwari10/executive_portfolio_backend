const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  uploadSingleImage,
  uploadMultipleImages,
  handleImageUploadError
} = require('../middleware/imageUpload');
const {
  getAllBlogs,
  getPublishedBlogs,
  getBlogById,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  uploadBlogImage,
  getAllCategories,
  getAllTags
} = require('../controllers/blogController');

// ===== PUBLIC ROUTES =====
router.get('/public', getPublishedBlogs);
router.get('/public/slug/:slug', getBlogBySlug);
router.get('/public/categories', getAllCategories);
router.get('/public/tags', getAllTags);

// ===== ADMIN ROUTES (Protected) =====
router.get('/admin', authenticate, getAllBlogs);
router.get('/admin/:id', authenticate, getBlogById);
router.post('/admin', authenticate, createBlog);
router.put('/admin/:id', authenticate, updateBlog);
router.delete('/admin/:id', authenticate, deleteBlog);

// Image upload endpoint (for rich text editor)
router.post(
  '/admin/upload-image',
  authenticate,
  uploadSingleImage,
  handleImageUploadError,
  uploadBlogImage
);

module.exports = router;
