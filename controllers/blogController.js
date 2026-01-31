const Blog = require('../models/Blog');
const { deleteImageFile } = require('../middleware/imageUpload');

// Utility: Parse YouTube/Vimeo URLs and generate embed codes
const parseVideoUrl = (url) => {
  let platform = 'other';
  let embedCode = '';

  // YouTube
  const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const youtubeMatch = url.match(youtubeRegex);
  if (youtubeMatch) {
    platform = 'youtube';
    embedCode = `<iframe width="560" height="315" src="https://www.youtube.com/embed/${youtubeMatch[1]}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  }

  // Vimeo
  const vimeoRegex = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)(?:$|\/|\?)/;
  const vimeoMatch = url.match(vimeoRegex);
  if (vimeoMatch) {
    platform = 'vimeo';
    embedCode = `<iframe src="https://player.vimeo.com/video/${vimeoMatch[3]}" width="640" height="360" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  }

  return { platform, embedCode };
};

// Get all blogs (Admin - includes drafts)
const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find()
      .populate('author', 'username email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blogs',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get published blogs (Public - only published and scheduled-past)
const getPublishedBlogs = async (req, res) => {
  try {
    const { category, tag, search, featured } = req.query;

    let query = {
      status: 'published',
      publishedAt: { $lte: new Date() }  // Only show if publish date has passed
    };

    if (category) {
      query.categories = category;
    }

    if (tag) {
      query.tags = tag;
    }

    if (featured === 'true') {
      query.isFeatured = true;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const blogs = await Blog.find(query)
      .select('-content')  // Exclude full content for listing
      .populate('author', 'username')
      .sort({ publishedAt: -1 });

    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blogs',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get single blog by ID (Admin)
const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('author', 'username email');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blog',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get single blog by slug (Public)
const getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug })
      .populate('author', 'username');

    if (!blog || !blog.isPublic()) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Increment view count
    blog.views += 1;
    await blog.save();

    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blog',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Create blog
const createBlog = async (req, res) => {
  try {
    const blogData = {
      ...req.body,
      author: req.admin.id
    };

    console.log('Creating blog with data:', blogData);

    // Convert empty strings to null for date fields
    if (blogData.publishedAt === '') {
      blogData.publishedAt = null;
    }
    if (blogData.scheduledFor === '') {
      blogData.scheduledFor = null;
    }

    // Process video URLs if provided
    if (blogData.videos && Array.isArray(blogData.videos)) {
      blogData.videos = blogData.videos.map(video => {
        const { platform, embedCode } = parseVideoUrl(video.url);
        return { ...video, platform, embedCode };
      });
    }

    // Auto-publish if publishedAt is not set and status is published
    if (blogData.status === 'published' && !blogData.publishedAt) {
      blogData.publishedAt = new Date();
    }

    const blog = await Blog.create(blogData);

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      data: blog
    });
  } catch (error) {
    console.error('Error creating blog:', error);
    res.status(400).json({
      success: false,
      message: 'Failed to create blog',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Update blog
const updateBlog = async (req, res) => {
  try {
    // Convert empty strings to null for date fields
    if (req.body.publishedAt === '') {
      req.body.publishedAt = null;
    }
    if (req.body.scheduledFor === '') {
      req.body.scheduledFor = null;
    }

    // Process video URLs if provided
    if (req.body.videos && Array.isArray(req.body.videos)) {
      req.body.videos = req.body.videos.map(video => {
        const { platform, embedCode } = parseVideoUrl(video.url);
        return { ...video, platform, embedCode };
      });
    }

    // Handle status change to published
    if (req.body.status === 'published' && !req.body.publishedAt) {
      req.body.publishedAt = new Date();
    }

    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('author', 'username email');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Blog updated successfully',
      data: blog
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Failed to update blog',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Delete blog
const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Delete associated images from filesystem
    if (blog.featuredImage && blog.featuredImage.url) {
      const filename = blog.featuredImage.url.split('/').pop();
      deleteImageFile(filename);
    }

    if (blog.images && blog.images.length > 0) {
      blog.images.forEach(img => {
        if (img.url) {
          const filename = img.url.split('/').pop();
          deleteImageFile(filename);
        }
      });
    }

    await Blog.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Blog deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete blog',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Upload blog image (separate endpoint for rich text editor)
const uploadBlogImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    const imageUrl = `/uploads/blog-images/${req.file.filename}`;

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: imageUrl,
        filename: req.file.filename
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to upload image',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get all categories (for filtering)
const getAllCategories = async (req, res) => {
  try {
    const categories = await Blog.distinct('categories');

    res.status(200).json({
      success: true,
      data: categories.filter(cat => cat && cat.trim())
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get all tags (for filtering)
const getAllTags = async (req, res) => {
  try {
    const tags = await Blog.distinct('tags');

    res.status(200).json({
      success: true,
      data: tags.filter(tag => tag && tag.trim())
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tags',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = {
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
};
