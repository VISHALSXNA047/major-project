const { User } = require('../user/user.model');
const Token = require('./token.model');

/**
 * Auth Repository
 * Encapsulates all DB interactions for authentication
 */
class AuthRepository {
  async findUserByEmail(email) {
    return User.findOne({ email });
  }

  async findUserById(id) {
    return User.findById(id);
  }

  async createUser(userData) {
    return User.create(userData);
  }

  async updateUserById(userId, updateBody) {
    return User.findByIdAndUpdate(userId, updateBody, { new: true });
  }

  async saveToken(tokenData) {
    return Token.create(tokenData);
  }

  async getToken(token, type) {
    return Token.findOne({ token, type, isBlacklisted: false });
  }

  async deleteToken(id) {
    return Token.findByIdAndDelete(id);
  }

  async blacklistToken(id) {
    return Token.findByIdAndUpdate(id, { isBlacklisted: true });
  }
}

module.exports = new AuthRepository();
