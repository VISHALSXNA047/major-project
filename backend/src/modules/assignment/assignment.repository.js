const { Assignment, Submission } = require('../engagement/engagement.model');

/**
 * Assignment Repository
 * Managing institutional task distribution and submission records
 */
class AssignmentRepository {
  async saveAssignment(data) {
    return Assignment.create(data);
  }

  async findAssignmentById(id) {
    return Assignment.findById(id);
  }

  async saveSubmission(data) {
    return Submission.create(data);
  }

  async listAssignmentsBySubject(subjectId, tenantId) {
    return Assignment.find({ subject: subjectId, tenantId }).sort({ deadline: 1 });
  }

  async listSubmissionsByAssignment(assignmentId, tenantId) {
    return Submission.find({ assignment: assignmentId, tenantId }).populate('student', 'name email');
  }
}

module.exports = new AssignmentRepository();
