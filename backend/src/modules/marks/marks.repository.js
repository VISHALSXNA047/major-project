const { Marks } = require('../academic/operations.model');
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
    return AuditLog.create(logData);
  }

  async findByStudent(studentId, tenantId) {
    return Marks.find({ student: studentId, tenantId }).populate('subject', 'name code');
  }
}

module.exports = new MarksRepository();
