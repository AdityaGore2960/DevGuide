const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

// Promote a user to admin by their email address
async function makeAdmin() {
  const emailArg = (process.argv[2] || '').trim().toLowerCase();
  if (!emailArg) {
    console.error('Usage: node scripts/makeAdmin.js <email>');
    process.exit(1);
  }

  try {
    await connectDB();

    const user = await User.findOne({ email: emailArg });
    if (!user) {
      console.error('User not found: ' + emailArg);
      await mongoose.connection.close();
      process.exit(1);
    }

    user.role = 'admin';
    await user.save();
    console.log('Updated ' + user.email + ' to admin');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Failed to update user:', error.message);
    process.exit(1);
  }
}

makeAdmin();

