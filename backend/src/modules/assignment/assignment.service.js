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
      facultyId,
    });
  }

  /**
   * Submit Student Work
   */
  async submitWork(studentId, tenantId, assignmentId, submissionData) {
    const assignment = await assignmentRepository.findAssignmentById(assignmentId);
    if (!assignment) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Assignment not found');
    }

    const isLate = new Date() > new Date(assignment.deadline);

    return assignmentRepository.saveSubmission({
      ...submissionData,
      assignmentId,
      studentId,
      tenantId,
      isLate,
    });
  }

  /**
   * Get Student Task List with Submission Status
   */
  async getStudentTasks(studentId, tenantId) {
    const assignments = await assignmentRepository.listAllAssignments(tenantId);
    const submissions = await assignmentRepository.findStudentSubmissions(studentId, tenantId);

    return assignments.map(a => {
      const submission = submissions.find(s => s.assignmentId.toString() === a._id.toString());
      return {
        ...a.toObject(),
        status: submission ? (submission.isLate ? 'SUBMITTED_LATE' : 'SUBMITTED') : (new Date() > new Date(a.deadline) ? 'OVERDUE' : 'PENDING'),
        submittedAt: submission?.submittedAt,
        fileUrl: submission?.fileUrl
      };
    });
  }

  async getFacultyTasks(facultyId, tenantId) {
    // Basic implementation: List all and maybe filter by facultyId if required
    return assignmentRepository.listAllAssignments(tenantId);
  }

  async getAssignmentSubmissions(assignmentId, tenantId) {
    return assignmentRepository.listSubmissionsByAssignment(assignmentId, tenantId);
  }
}

module.exports = new AssignmentService();
