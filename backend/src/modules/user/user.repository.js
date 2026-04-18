const User = require('./user.model');
const { StudentProfile, FacultyProfile } = require('./profile.model');

/**
 * User Repository
 * Centralized DB access for user identities and related profiles
 */
class UserRepository {
  async findById(id) {
    return User.findById(id);
  }

  async findByEmail(email) {
    return User.findOne({ email });
  }

  async update(id, updateBody) {
    return User.findByIdAndUpdate(id, updateBody, { new: true });
  }

  // Profile Specific
  async findStudentProfile(userId) {
    return StudentProfile.findOne({ user: userId });
  }

  async findFacultyProfile(userId) {
    return FacultyProfile.findOne({ user: userId });
  }

  async updateStudentProfile(userId, updateData) {
    return StudentProfile.findOneAndUpdate({ user: userId }, updateData, { new: true });
  }
}

module.exports = new UserRepository();
