const httpStatus = require('http-status');
const StudentProfile = require('./student.model');
const { ApiError } = require('../../common/utils');

/**
 * Get student profile
 */
const getProfile = async (userId) => {
  return StudentProfile.findOne({ user: userId });
};

/**
 * Update student profile with workflow constraints
 */
const updateProfile = async (userId, updateData) => {
  const profile = await StudentProfile.findOne({ user: userId });
  if (!profile) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Student profile not found');
  }

  // If already reached limit of 3, move to HOD approval workflow
  if (profile.editCount >= 3) {
    profile.pendingUpdate = updateData;
    profile.isUpdatePending = true;
    await profile.save();
    return {
      message: 'Edit limit reached. Your update request has been sent to HOD for approval.',
      pending: true,
    };
  }

  // Otherwise, update directly and increment count
  Object.assign(profile, updateData);
  profile.editCount += 1;
  await profile.save();

  return {
    message: 'Profile updated successfully',
    profile,
    pending: false,
  };
};

/**
 * HOD Approval logic
 */
const approveProfileUpdate = async (studentUserId, approved = true) => {
  const profile = await StudentProfile.findOne({ user: studentUserId });
  if (!profile || !profile.isUpdatePending) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'No pending update found');
  }

  if (approved) {
    Object.assign(profile, profile.pendingUpdate);
    profile.editCount += 1; // Increment count or keep it at 3? 
    // Usually, we want to reset or just let them edit once via HOD.
  }

  profile.pendingUpdate = null;
  profile.isUpdatePending = false;
  await profile.save();

  return profile;
};

module.exports = {
  getProfile,
  updateProfile,
  approveProfileUpdate,
};
