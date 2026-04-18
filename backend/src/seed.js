const mongoose = require('mongoose');
const config = require('./config');
const User = require('./modules/user/user.model');
const logger = require('./common/logger');

const users = [
  {
    name: 'Main Admin',
    email: 'admin@college.edu',
    password: 'password123',
    role: 'ADMIN',
  },
  {
    name: 'Dr. Smith',
    email: 'hod.cs@college.edu',
    password: 'password123',
    role: 'HOD',
  },
  {
    name: 'Prof. Alice',
    email: 'faculty1@college.edu',
    password: 'password123',
    role: 'FACULTY',
  },
  {
    name: 'John Doe',
    email: 'student1@college.edu',
    password: 'password123',
    role: 'STUDENT',
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(config.mongodb.uri, config.mongodb.options);
    logger.info('Connected to MongoDB for seeding');

    // Clear existing data
    await User.deleteMany({});
    logger.info('Cleared existing users');

    // Insert new users
    await User.create(users);
    logger.info('Inserted seed users');

    logger.info('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database', error);
    process.exit(1);
  }
};

seedDB();
