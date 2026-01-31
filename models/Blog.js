const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  // Rich Text Content
  content: {
    type: String,
    required: true
  },
  excerpt: {
    type: String,
    maxlength: 300
  },

  // Media
  featuredImage: {
    url: String,
    alt: String
  },
  images: [{
    url: String,
    alt: String,
    caption: String,
    order: Number
  }],
  videos: [{
    url: String,
    embedCode: String,
    platform: {
      type: String,
      enum: ['youtube', 'vimeo', 'other']
    },
    title: String
  }],

  // Organization
  categories: [{
    type: String,
    trim: true
  }],
  tags: [{
    type: String,
    trim: true
  }],

  // SEO
  seo: {
    metaTitle: String,
    metaDescription: {
      type: String,
      maxlength: 160
    },
    keywords: [String],
    ogImage: String
  },

  // Publishing
  status: {
    type: String,
    enum: ['draft', 'published', 'unpublished'],
    default: 'draft'
  },
  publishedAt: {
    type: Date,
    default: null
  },
  scheduledFor: {
    type: Date,
    default: null
  },

  // Metadata
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  readTime: {
    type: Number,
    default: 5
  },
  views: {
    type: Number,
    default: 0
  },

  // Order and visibility
  order: {
    type: Number,
    default: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for performance
blogSchema.index({ slug: 1 });
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ categories: 1 });
blogSchema.index({ tags: 1 });

// Method to check if blog should be visible to public
blogSchema.methods.isPublic = function() {
  if (this.status !== 'published') return false;
  if (!this.publishedAt) return false;
  return new Date(this.publishedAt) <= new Date();
};

// Pre-save hook for auto-generation
blogSchema.pre('save', function(next) {
  // Auto-generate slug from title if not provided or empty
  if (!this.slug || this.slug.trim() === '') {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  // Auto-calculate read time based on content
  if (this.isModified('content')) {
    const wordsPerMinute = 200;
    const wordCount = this.content.split(/\s+/).length;
    this.readTime = Math.ceil(wordCount / wordsPerMinute) || 1;
  }

  next();
});

module.exports = mongoose.model('Blog', blogSchema);
