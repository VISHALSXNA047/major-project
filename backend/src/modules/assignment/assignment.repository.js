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
    return Assignment.findById(id).populate('subjectId', 'name code');
  }

  async saveSubmission(data) {
    // Upsert submission if student submits again (re-upload)
    return Submission.findOneAndUpdate(
      { assignmentId: data.assignmentId, studentId: data.studentId, tenantId: data.tenantId },
      data,
      { upsert: true, new: true }
    );
  }

  async listAssignmentsBySubject(subjectId, tenantId) {
    return Assignment.find({ subjectId, tenantId }).sort({ deadline: 1 }).populate('subjectId', 'name code');
  }

  async listAllAssignments(tenantId) {
    return Assignment.find({ tenantId }).sort({ deadline: 1 }).populate('subjectId', 'name code');
  }

  async listSubmissionsByAssignment(assignmentId, tenantId) {
    return Submission.find({ assignmentId, tenantId }).populate('studentId', 'email');
  }

  async findStudentSubmissions(studentId, tenantId) {
    return Submission.find({ studentId, tenantId });
  }
}

module.exports = new AssignmentRepository();
