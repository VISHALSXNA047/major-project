const httpStatus = require('http-status');
const Marks = require('./marks.model');
const AuditLog = require('../../common/logger/audit.model');
const { ApiError } = require('../../common/utils');

/**
 * Save marks (Immutable logic)
 */
const saveMarks = async (marksData, performedBy) => {
  const existing = await Marks.findOne({
    student: marksData.student,
    subject: marksData.subject,
    examType: marksData.examType,
  });

  if (existing) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Marks already exist. To update, contact Admin.');
  }

  const marks = await Marks.create({ ...marksData, markedBy: performedBy });
  
  await AuditLog.create({
    module: 'MARKS',
    action: 'CREATE',
    recordId: marks._id,
    newData: marks,
    performedBy,
  });

  return marks;
};

/**
 * Admin override for marks
 */
const overrideMarks = async (marksId, updateData, adminId, reason) => {
  const marks = await Marks.findById(marksId);
  if (!marks) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Marks record not found');
  }

  const oldData = marks.toObject();
  Object.assign(marks, updateData);
  await marks.save();

  await AuditLog.create({
    module: 'MARKS',
    action: 'UPDATE',
    recordId: marks._id,
    oldData,
    newData: marks,
    performedBy: adminId,
    reason,
  });

  return marks;
};

module.exports = {
  saveMarks,
  overrideMarks,
};
