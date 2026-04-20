const { User, StudentProfile, FacultyProfile } = require('./user.model');

/**
 * User Repository
 * Centralized DB access for user identities and related profiles
 */
class UserRepository {
  async findById(id) {
    return User.findById(id).populate('profileRef');
  }

  async findByEmail(email) {
    return User.findOne({ email }).populate('profileRef');
  }

  async findAll(filter = {}, options = {}) {
    return User.find(filter).populate('profileRef');
  }

  async deleteById(id) {
    const user = await User.findById(id);
    if (!user) return null;
    
    // Cleanup profiles
    if (user.role === 'STUDENT') await StudentProfile.deleteOne({ userId: id });
    if (user.role === 'FACULTY' || user.role === 'HOD') await FacultyProfile.deleteOne({ userId: id });
    
    return User.findByIdAndDelete(id);
  }

  async update(id, updateBody) {
    return User.findByIdAndUpdate(id, updateBody, { new: true });
  }

  // Profile Specific
  async findStudentProfile(userId) {
    return StudentProfile.findOne({ userId });
  }

  async findFacultyProfile(userId) {
    return FacultyProfile.findOne({ userId });
  }

  async updateStudentProfile(userId, updateData) {
    return StudentProfile.findOneAndUpdate({ userId }, updateData, { new: true });
  }

  async createStudentProfile(data) {
    return StudentProfile.create(data);
  }

  async createFacultyProfile(data) {
    return FacultyProfile.create(data);
  }
}

module.exports = new UserRepository();
