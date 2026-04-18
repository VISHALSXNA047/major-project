const User = require('../user/user.model');
const RefreshToken = require('./token.model');

const findUserByEmail = async (email) => {
  return User.findOne({ email });
};

const findUserById = async (id) => {
  return User.findById(id);
};

const createUser = async (userBody) => {
  return User.create(userBody);
};

const saveRefreshToken = async (tokenData) => {
  return RefreshToken.create(tokenData);
};

const findRefreshToken = async (token) => {
  return RefreshToken.findOne({ token, isBlacklisted: false });
};

const revokeRefreshToken = async (tokenId) => {
  return RefreshToken.findByIdAndUpdate(tokenId, { isBlacklisted: true });
};

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  saveRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
};
