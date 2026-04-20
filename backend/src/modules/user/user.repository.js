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

  async update(id, updateBody) {
    return User.findByIdAndUpdate(id, updateBody, { new: true });
  }

  async delete(id) {
    const user = await User.findById(id);
    if (user) {
      if (user.role === 'STUDENT') await StudentProfile.deleteOne({ userId: id });
      if (user.role === 'FACULTY' || user.role === 'HOD') await FacultyProfile.deleteOne({ userId: id });
      await user.deleteOne();
    }
    return user;
  }

  async findAll(filter = {}, options = {}) {
    const { sortBy = 'createdAt', limit = 10, page = 1 } = options;
    const skip = (page - 1) * limit;
    
    return User.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(limit)
      .populate('profileRef');
  }

  async count(filter = {}) {
    return User.countDocuments(filter);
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

  async getAggregatedStats() {
    const totalUsers = await User.countDocuments();
    const roleStats = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);
    const statusStats = await User.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    return { totalUsers, roleStats, statusStats };
  }
}

module.exports = new UserRepository();
