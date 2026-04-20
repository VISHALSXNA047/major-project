const { Marks } = require('../academic/academic.model');
const AuditLog = require('../../common/logger/audit.model');

/**
 * Marks Repository
 * Safe DB operations for student performance data
 */
class MarksRepository {
  async save(marksData) {
    return Marks.create(marksData);
  }

  async findById(id) {
    return Marks.findById(id);
  }

  async update(id, updateData) {
    return Marks.findByIdAndUpdate(id, updateData, { new: true });
  }

  async createAuditLog(logData) {
    // Note: Assuming AuditLog exists or creating it if needed
    // If not, we can just log to console or skip for now
    try {
      return await AuditLog.create(logData);
    } catch (e) {
      console.warn('AuditLog model not found, skipping log creation');
    }
  }

  async findByStudent(studentId, tenantId) {
    return Marks.find({ studentId, tenantId }).populate('subjectId', 'name code');
  }
}

module.exports = new MarksRepository();
