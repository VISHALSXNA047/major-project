const httpStatus = require('http-status');
const marksRepository = require('./marks.repository');
const { ApiError } = require('../../common/utils/apiProxy');

/**
 * Marks Service
 * Enforcing academic immutability and providing audited administrative overrides
 */
class MarksService {
  /**
   * Helper to calculate Grade based on marks
   */
  calculateGrade(marks, total = 100) {
    const percentage = (marks / total) * 100;
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    if (percentage >= 40) return 'E';
    return 'F';
  }

  /**
   * Save marks for a batch of students or single entry
   */
  async addMarks(facultyId, tenantId, marksData) {
    // If it's an array, process bulk; otherwise single
    const entries = Array.isArray(marksData) ? marksData : [marksData];
    
    const processedEntries = entries.map(entry => ({
      ...entry,
      grade: this.calculateGrade(entry.marks, entry.maxMarks || 100),
      tenantId,
      markedBy: facultyId,
      isLocked: true
    }));

    // For simplicity, we create them one by one or use insertMany
    // Here we'll just save them
    const results = [];
    for (const entry of processedEntries) {
      const saved = await marksRepository.save(entry);
      results.push(saved);
    }

    return results;
  }

  /**
   * Admin Override Logic
   */
  async adminOverride(adminId, tenantId, marksId, updateData) {
    const marks = await marksRepository.findById(marksId);
    if (!marks) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Marks record not found');
    }

    const oldData = { ...marks.toObject() };
    const newGrade = this.calculateGrade(updateData.marksObtained, marks.maxMarks || 100);

    const updatedMarks = await marksRepository.update(marksId, {
      marks: updateData.marksObtained,
      grade: newGrade,
    });

    await marksRepository.createAuditLog({
      module: 'MARKS',
      action: 'ADMIN_OVERRIDE',
      recordId: marksId,
      oldData,
      newData: updatedMarks.toObject(),
      performedBy: adminId,
      reason: updateData.reason,
      tenantId,
    });

    return updatedMarks;
  }

  async getStudentMarks(studentId, tenantId) {
    const records = await marksRepository.findByStudent(studentId, tenantId);
    return records.map(r => ({
      ...r.toObject(),
      status: r.marks >= 40 ? 'PASS' : 'FAIL'
    }));
  }
}

module.exports = new MarksService();
