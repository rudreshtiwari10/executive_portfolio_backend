const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Admin = require('../models/Admin');

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Create admin user
const createAdmin = async () => {
  try {
    const username = process.env.ADMIN_USERNAME;
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!username || !email || !password) {
      console.error('Missing required environment variables.');
      console.error('Set ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD in your .env file before running this script.');
      return;
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username });

    if (existingAdmin) {
      console.log('Admin user already exists!');
      return;
    }

    // Create new admin
    const admin = await Admin.create({
      username,
      email,
      password,
      role: 'superadmin'
    });

    console.log('Admin user created successfully!');

  } catch (error) {
    console.error('Error creating admin:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
};

// Run the script
const run = async () => {
  await connectDB();
  await createAdmin();
};

run();
