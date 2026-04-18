const httpStatus = require('http-status');
const userRepository = require('./user.repository');

/**
 * Update Student Profile Logic
 * - Up to 3 edits: Auto-apply
 * - After 3 edits: Mark as pending for HOD approval
 */
const requestStudentProfileUpdate = async (userId, updateBody) => {
  const profile = await userRepository.findStudentProfileByUserId(userId);
  if (!profile) {
    throw new Error('Student profile not found');
  }

  if (profile.editCount < 3) {
    // Auto-approve and increment count
    const updatedProfile = await userRepository.updateStudentProfile(userId, {
      ...updateBody,
      editCount: profile.editCount + 1,
    });
    return { status: 'applied', data: updatedProfile };
  }

  // Edit count limit reached -> Move to approval workflow
  const pendingProfile = await userRepository.updateStudentProfile(userId, {
    pendingUpdate: updateBody,
    isUpdatePending: true,
  });
  
  return { 
    status: 'pending', 
    message: 'Profile edit limit reached. Update request sent to HOD for approval.',
    data: pendingProfile 
  };
};

/**
 * HOD Approval Logic
 */
const processProfileApproval = async (studentUserId, approved) => {
  const profile = await userRepository.findStudentProfileByUserId(studentUserId);
  if (!profile || !profile.isUpdatePending) {
    throw new Error('No pending update found for this student');
  }

  if (!approved) {
    // Rejected: Just clear the pending flag
    return userRepository.updateStudentProfile(studentUserId, {
      isUpdatePending: false,
      pendingUpdate: null,
    });
  }

  // Approved: Apply pending changes and clear flags
  return userRepository.updateStudentProfile(studentUserId, {
    ...profile.pendingUpdate,
    isUpdatePending: false,
    pendingUpdate: null,
    editCount: profile.editCount + 1, // Only increment if approved? Usually yes.
  });
};

module.exports = {
  requestStudentProfileUpdate,
  processProfileApproval,
};
