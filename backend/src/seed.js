const mongoose = require('mongoose');
const config = require('./config');
const User = require('./modules/user/user.model');
const StudentProfile = require('./modules/student/student.model');
const FacultyProfile = require('./modules/faculty/faculty.model');
const Attendance = require('./modules/attendance/attendance.model');
const Timetable = require('./modules/timetable/timetable.model');
const logger = require('./common/logger');

const users = [
  {
    _id: new mongoose.Types.ObjectId(),
    name: 'Main Admin',
    email: 'admin@college.edu',
    password: 'password123',
    role: 'ADMIN',
  },
  {
    _id: new mongoose.Types.ObjectId(),
    name: 'Dr. Smith',
    email: 'hod.cs@college.edu',
    password: 'password123',
    role: 'HOD',
  },
  {
    _id: new mongoose.Types.ObjectId(),
    name: 'Prof. Alice',
    email: 'faculty1@college.edu',
    password: 'password123',
    role: 'FACULTY',
  },
  {
    _id: new mongoose.Types.ObjectId(),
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
    await StudentProfile.deleteMany({});
    await FacultyProfile.deleteMany({});
    await Attendance.deleteMany({});
    await Timetable.deleteMany({});
    
    logger.info('Cleared existing data');

    // Insert new users
    const createdUsers = await User.create(users);
    
    // Create profiles
    const student = createdUsers.find(u => u.role === 'STUDENT');
    await StudentProfile.create({
      user: student._id,
      registrationNumber: 'REG12345',
      batch: '2024-CS',
      semester: 4
    });

    const faculty = createdUsers.find(u => u.role === 'FACULTY');
    await FacultyProfile.create({
      user: faculty._id,
      facultyId: 'FAC001',
      department: 'Computer Science',
      designation: 'Assistant Professor'
    });

    logger.info('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database', error);
    process.exit(1);
  }
};

seedDB();
