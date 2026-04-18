const User = require('../user/user.model');
const RefreshToken = require('./token.model');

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

  async saveRefreshToken(tokenData) {
    return RefreshToken.create(tokenData);
  }

  async getRefreshToken(token) {
    return RefreshToken.findOne({ token, isBlacklisted: false });
  }

  async updateRefreshToken(id, update) {
    return RefreshToken.findByIdAndUpdate(id, update, { new: true });
  }
}

module.exports = new AuthRepository();
