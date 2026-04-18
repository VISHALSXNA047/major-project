const httpStatus = require('http-status');
const userRepository = require('./user.repository');
const { ApiError } = require('../../common/utils');

const createUser = async (userBody) => {
  if (await userRepository.getUserByEmail(userBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }
  return userRepository.createUser(userBody);
};

const queryUsers = async (filter, options) => {
  // Logic for pagination would go here
  // For now return all for simplicity in demo
  return userRepository.findAll(filter); 
};

const getUserById = async (id) => {
  return userRepository.getUserById(id);
};

const updateUserById = async (userId, updateBody) => {
  const user = await userRepository.getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  if (updateBody.email && (await userRepository.getUserByEmail(updateBody.email))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }
  return userRepository.updateUserById(userId, updateBody);
};

module.exports = {
  createUser,
  getUserById,
  updateUserById,
};
