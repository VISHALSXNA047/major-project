const httpStatus = require('http-status');
const Marks = require('./marks.model');
const AuditLog = require('../../common/logger/audit.model');

/**
 * Save Marks (Immutability enforced)
 */
const saveMarks = async (facultyId, marksData) => {
  const marks = await Marks.create({
    ...marksData,
    markedBy: facultyId,
    isLocked: true, // Lock immediately upon save
  });

  await AuditLog.create({
    action: 'CREATE',
    recordId: marks.id,
    newData: marks.toObject(),
    performedBy: facultyId,
    reason: 'Initial marks entry',
  });

  return marks;
};

/**
 * Admin Override (Audit trail mandatory)
 */
const overrideMarks = async (adminId, marksId, updateData) => {
  const marks = await Marks.findById(marksId);
  if (!marks) {
    throw new Error('Marks record not found');
  }

  const oldData = marks.toObject();
  
  // Apply update
  marks.marksObtained = updateData.marksObtained;
  await marks.save();

  // Record in Audit Log
  await AuditLog.create({
    action: 'OVERRIDE',
    recordId: marks.id,
    oldData,
    newData: marks.toObject(),
    performedBy: adminId,
    reason: updateData.reason,
  });

  return marks;
};

module.exports = {
  saveMarks,
  overrideMarks,
};
