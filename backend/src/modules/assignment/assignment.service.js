const Assignment = require('./assignment.model');
const Submission = require('./submission.model');

/**
 * Create a new assignment
 */
const createAssignment = async (facultyId, assignmentBody) => {
  return Assignment.create({
    ...assignmentBody,
    faculty: facultyId,
  });
};

/**
 * Submit assignment with automatic late flagging
 */
const submitAssignment = async (studentId, assignmentId, submissionBody) => {
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) {
    throw new Error('Assignment not found');
  }

  // Determine if late
  const isLate = new Date() > new Date(assignment.deadline);

  return Submission.create({
    ...submissionBody,
    assignment: assignmentId,
    student: studentId,
    isLate,
  });
};

/**
 * Get submissions for an assignment (Faculty only)
 */
const getSubmissions = async (assignmentId) => {
  return Submission.find({ assignment: assignmentId }).populate('student', 'name email');
};

module.exports = {
  createAssignment,
  submitAssignment,
  getSubmissions,
};
