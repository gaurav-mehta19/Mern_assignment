require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User.model');
const { MONGO_URI } = require('../config/env');

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'Admin@123',
    role: 'admin',
    isActive: true,
  },
  {
    name: 'Manager User',
    email: 'manager@test.com',
    password: 'Manager@123',
    role: 'manager',
    isActive: true,
  },
  {
    name: 'Regular User',
    email: 'user@test.com',
    password: 'User@1234',
    role: 'user',
    isActive: true,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    for (const userData of seedUsers) {
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        console.log(`User ${userData.email} already exists — skipping`);
        continue;
      }
      const hashed = await bcrypt.hash(userData.password, 12);
      await User.create({ ...userData, password: hashed });
      console.log(`Created: ${userData.email} (${userData.role})`);
    }

    console.log('\nSeed complete!');
    console.log('----------------------------');
    console.log('Admin:   admin@test.com   / Admin@123');
    console.log('Manager: manager@test.com / Manager@123');
    console.log('User:    user@test.com    / User@1234');
  } catch (err) {
    console.error('Seed failed:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
