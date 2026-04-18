const User = require('./user.model');
const StudentProfile = require('./student.model');
const FacultyProfile = require('./faculty.model');

const findStudentProfileByUserId = async (userId) => {
  return StudentProfile.findOne({ user: userId });
};

const findFacultyProfileByUserId = async (userId) => {
  return FacultyProfile.findOne({ user: userId });
};

const updateStudentProfile = async (userId, updateData) => {
  return StudentProfile.findOneAndUpdate({ user: userId }, updateData, { new: true });
};

const findPendingStudentUpdates = async () => {
  return StudentProfile.find({ isUpdatePending: true }).populate('user', 'name email');
};

module.exports = {
  findStudentProfileByUserId,
  findFacultyProfileByUserId,
  updateStudentProfile,
  findPendingStudentUpdates,
};
