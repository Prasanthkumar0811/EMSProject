import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

import connectDB from '../config/db.js';
import User from '../models/User.model.js';

const seedAdmin = async () => {
  try {
    await connectDB();

    const existingUser = await User.findOne({
      email: process.env.ADMIN_EMAIL
    });

    if (existingUser) {
      throw new Error('An account with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(
      process.env.ADMIN_PASSWORD,
      12
    );

    const admin = await User.create({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: hashedPassword,
      role: 'admin',
      isActive: true,
      isInvitationAccepted: true
    });

    console.log('Admin created successfully:', admin.email);

  } catch (error) {
    console.error('Admin creation failed:', error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();