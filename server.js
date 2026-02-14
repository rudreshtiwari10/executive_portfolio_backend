const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4006;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:4005',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static file serving for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.error('Make sure MongoDB is running on your system');
    // Don't exit the process, allow the server to run without DB for now
    // process.exit(1);
  }
};

// Connect to MongoDB
connectDB();

// Load AI vector store
try {
  const { loadVectors } = require('./ai/lib/retriever');
  loadVectors();
} catch (err) {
  console.warn('AI vector store not loaded:', err.message);
  console.warn('Run: node ai/scripts/ingest.js to set up the AI assistant');
}

// Start scheduled publishing for blogs
const { startScheduler } = require('./utils/scheduledPublishing');
startScheduler();

// Basic route
app.get('/', (req, res) => {
  res.json({
    message: 'Abhishek Singh Portfolio API',
    status: 'Server is running',
    version: '1.0.0'
  });
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});

// Import routes
const authRoutes = require('./routes/auth');
const contentRoutes = require('./routes/content');
const messageRoutes = require('./routes/messages');
const blogRoutes = require('./routes/blog');

// API Routes
app.use('/api/admin/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/blog', blogRoutes);

// CEO AI Chat
app.use('/api/ceo-chat', require('./ai/routes/chat'));

// Future routes
// app.use('/api/schedule', require('./routes/schedule'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
