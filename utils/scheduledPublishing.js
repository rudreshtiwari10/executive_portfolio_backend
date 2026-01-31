const Blog = require('../models/Blog');

// Function to publish scheduled blogs
const publishScheduledBlogs = async () => {
  try {
    const now = new Date();

    const result = await Blog.updateMany(
      {
        status: 'published',
        scheduledFor: { $lte: now },
        publishedAt: null
      },
      {
        $set: { publishedAt: now },
        $unset: { scheduledFor: '' }
      }
    );

    if (result.modifiedCount > 0) {
      console.log(`Published ${result.modifiedCount} scheduled blog(s)`);
    }
  } catch (error) {
    console.error('Error publishing scheduled blogs:', error);
  }
};

// Run every minute (can be adjusted)
const startScheduler = () => {
  setInterval(publishScheduledBlogs, 60000); // 60 seconds
  console.log('Blog scheduler started');
};

module.exports = { publishScheduledBlogs, startScheduler };
