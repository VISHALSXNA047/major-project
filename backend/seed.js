const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('./src/config');
const { User, StudentProfile, FacultyProfile } = require('./src/modules/user/user.model');
const { Department, Subject, Timetable } = require('./src/modules/academic/academic.model');
const { Fees, Notification } = require('./src/modules/engagement/engagement.model');

const seedData = async () => {
  try {
    await mongoose.connect(config.mongoose.url);
    console.log('Connected to MongoDB for seeding...');

    // 1. Clear Existing Data
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany();
    }
    console.log('Cleaned database.');

    const tenantId = 'T-ERP-001';
    const hashedPassword = await bcrypt.hash('Password123!', 12);

    // 2. Create Department
    const dept = await Department.create({
      tenantId,
      name: 'Computer Science & Engineering',
    });

    // 3. Create Admin
    const adminUser = await User.create({
      tenantId,
      email: 'admin@college.edu',
      password: hashedPassword,
      role: 'ADMIN',
    });

    // 4. Create HOD & Linking
    const hodUser = await User.create({
      tenantId,
      email: 'hod.cs@college.edu',
      password: hashedPassword,
      role: 'HOD',
    });
    await Department.findByIdAndUpdate(dept._id, { hodId: hodUser._id });

    // 5. Create Faculty & Profile
    const facultyUser = await User.create({
      tenantId,
      email: 'faculty.one@college.edu',
      password: hashedPassword,
      role: 'FACULTY',
    });
    const facultyProfile = await FacultyProfile.create({
      tenantId,
      userId: facultyUser._id,
      departmentId: dept._id,
      designation: 'Senior Professor',
    });
    await User.findByIdAndUpdate(facultyUser._id, { profileRef: facultyProfile._id, roleProfileModel: 'FacultyProfile' });

    // 6. Create Student & Profile
    const studentUser = await User.create({
      tenantId,
      email: 'student.zero@college.edu',
      password: hashedPassword,
      role: 'STUDENT',
    });
    const studentProfile = await StudentProfile.create({
      tenantId,
      userId: studentUser._id,
      rollNumber: 'CS2026-001',
      departmentId: dept._id,
      academicDetails: { batch: '2022-2026', semester: 4 },
    });
    await User.findByIdAndUpdate(studentUser._id, { profileRef: studentProfile._id, roleProfileModel: 'StudentProfile' });

    // 7. Academic Setup (Subject & Timetable)
    const subject = await Subject.create({
      tenantId,
      name: 'Cloud Computing Architecture',
      code: 'CS401',
      departmentId: dept._id,
      facultyId: facultyUser._id,
    });
    await Department.findByIdAndUpdate(dept._id, { $push: { subjects: subject._id } });

    await Timetable.create({
      tenantId,
      departmentId: dept._id,
      subjectId: subject._id,
      facultyId: facultyUser._id,
      room: 'Lab-A1',
      day: 'MONDAY',
      timeSlot: '09:00-11:00',
    });

    // 8. Financial Initializer
    await Fees.create({
      tenantId,
      studentId: studentUser._id,
      totalAmount: 75000,
      paidAmount: 25000,
      status: 'partial',
    });

    // 9. Initial Notification
    await Notification.create({
      tenantId,
      title: 'Welcome to ERP v1.0',
      message: 'Initial system seeding complete. All modules operational.',
      targetRole: 'ALL',
      createdBy: adminUser._id,
    });

    console.log('✅ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
