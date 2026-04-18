const httpStatus = require('http-status');
const marksRepository = require('./marks.repository');
const { ApiError } = require('../../common/utils/apiProxy');

/**
 * Marks Service
 * Enforcing academic immutability and providing audited administrative overrides
 */
class MarksService {
  /**
   * Save initial marks (Locks immediately)
   */
  async addMarks(facultyId, tenantId, marksData) {
    const marks = await marksRepository.save({
      ...marksData,
      tenantId,
      markedBy: facultyId,
      isLocked: true, // Core Business Rule: Immutable after save
    });

    return marks;
  }

  /**
   * Admin Override Logic
   * Allows corrections on locked records with mandatory audit trail
   */
  async adminOverride(adminId, tenantId, marksId, updateData) {
    const marks = await marksRepository.findById(marksId);
    if (!marks) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Marks record not found');
    }

    const oldData = { ...marks.toObject() };

    // Perform Update
    const updatedMarks = await marksRepository.update(marksId, {
      marksObtained: updateData.marksObtained,
      // Note: isLocked stays true as overrides are also locked records
    });

    // Mandatory Audit Trail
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
    return marksRepository.findByStudent(studentId, tenantId);
  }
}

module.exports = new MarksService();
