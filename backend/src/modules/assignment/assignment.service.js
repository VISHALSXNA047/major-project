const httpStatus = require('http-status');
const assignmentRepository = require('./assignment.repository');
const { ApiError } = require('../../common/utils/apiProxy');

/**
 * Assignment Service
 * Business logic for task management and student submission auditing
 */
class AssignmentService {
  /**
   * Create Academic Task
   */
  async createAssignment(facultyId, tenantId, taskData) {
    return assignmentRepository.saveAssignment({
      ...taskData,
      tenantId,
      faculty: facultyId,
    });
  }

  /**
   * Submit Student Work
   * Automatically enforces deadline compliance
   */
  async submitWork(studentId, tenantId, assignmentId, submissionData) {
    const assignment = await assignmentRepository.findAssignmentById(assignmentId);
    if (!assignment) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Assignment not found');
    }

    // Business Logic: Automated Late Flagging
    const isLate = new Date() > new Date(assignment.deadline);

    return assignmentRepository.saveSubmission({
      ...submissionData,
      assignment: assignmentId,
      student: studentId,
      tenantId,
      isLate,
    });
  }

  async getTasks(subjectId, tenantId) {
    return assignmentRepository.listAssignmentsBySubject(subjectId, tenantId);
  }
}

module.exports = new AssignmentService();
