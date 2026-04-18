const httpStatus = require('http-status');
const userService = require('./user.service');
const userRepository = require('./user.repository');

const getMyProfile = async (req, res) => {
  const userId = req.user.id;
  let profile;
  
  if (req.user.role === 'STUDENT') {
    profile = await userRepository.findStudentProfileByUserId(userId);
  } else if (req.user.role === 'FACULTY' || req.user.role === 'HOD') {
    profile = await userRepository.findFacultyProfileByUserId(userId);
  }

  res.send({ user: req.user, profile });
};

const updateMyProfile = async (req, res) => {
  try {
    if (req.user.role !== 'STUDENT') {
      return res.status(httpStatus.FORBIDDEN).send({ message: 'Direct updates currently only for students' });
    }
    
    const result = await userService.requestStudentProfileUpdate(req.user.id, req.body);
    res.send(result);
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

const handleHODApproval = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { approved } = req.body;
    
    const updatedProfile = await userService.processProfileApproval(studentId, approved);
    res.send({ message: approved ? 'Update applied' : 'Update rejected', data: updatedProfile });
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  handleHODApproval,
};
