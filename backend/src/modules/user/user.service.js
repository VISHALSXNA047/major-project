const httpStatus = require('http-status');
const userRepository = require('./user.repository');
const { ApiError } = require('../../common/utils/apiProxy');

/**
 * User Service
 * Business logic for identity updates and role-specific constraints
 */
class UserService {
  /**
   * Update Student Profile with 3-edit logic
   */
  async requestStudentProfileUpdate(userId, updateBody) {
    const profile = await userRepository.findStudentProfile(userId);
    if (!profile) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Student profile not found');
    }

    // Logic: Auto-allow up to 3 edits
    if (profile.editCount < 3) {
      const updatedProfile = await userRepository.updateStudentProfile(userId, {
        ...updateBody,
        editCount: profile.editCount + 1,
      });
      return { status: 'APPLIED', data: updatedProfile };
    }

    // Logic: Limit reached -> Enter Approval Workflow
    const pendingProfile = await userRepository.updateStudentProfile(userId, {
      pendingData: updateBody,
      approvalRequired: true,
    });
    
    return { 
      status: 'PENDING_APPROVAL', 
      message: 'Profile edit limit reached. Request sent to HOD for approval.',
      data: pendingProfile 
    };
  }

  /**
   * HOD Approval Logic
   */
  async handleProfileApproval(studentUserId, isApproved) {
    const profile = await userRepository.findStudentProfile(studentUserId);
    if (!profile || !profile.approvalRequired) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'No pending approval found for this student');
    }

    if (!isApproved) {
      // Clear pending data on rejection
      return userRepository.updateStudentProfile(studentUserId, {
        approvalRequired: false,
        pendingData: {},
      });
    }

    // Apply pending data on approval
    return userRepository.updateStudentProfile(studentUserId, {
      ...profile.pendingData,
      approvalRequired: false,
      pendingData: {},
      editCount: profile.editCount + 1,
    });
  }

  async getProfile(userId, role) {
    const user = await userRepository.findById(userId);
    let profile = null;
    
    if (role === 'STUDENT') {
      profile = await userRepository.findStudentProfile(userId);
    } else if (role === 'FACULTY' || role === 'HOD') {
      profile = await userRepository.findFacultyProfile(userId);
    }
    
    return { user, profile };
  }

  async getUsers(filter = {}) {
    return userRepository.findAll(filter);
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    return user;
  }

  async updateUser(id, updateBody) {
    const user = await userRepository.update(id, updateBody);
    if (!user) {
      throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    return user;
  }

  async deleteUser(id) {
    const user = await userRepository.deleteById(id);
    if (!user) {
      throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    return user;
  }
}

module.exports = new UserService();
