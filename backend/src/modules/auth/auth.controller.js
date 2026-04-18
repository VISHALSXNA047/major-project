const httpStatus = require('http-status');
const authService = require('./auth.service');
const authRepository = require('./auth.repository');

const register = async (req, res) => {
  try {
    const user = await authRepository.createUser(req.body);
    const tokens = await authService.generateAuthTokens(user);
    res.status(httpStatus.CREATED).send({ user, tokens });
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await authService.loginUserWithEmailAndPassword(email, password);
    const tokens = await authService.generateAuthTokens(user);
    res.send({ user, tokens });
  } catch (error) {
    res.status(httpStatus.UNAUTHORIZED).send({ message: error.message });
  }
};

const refreshTokens = async (req, res) => {
  try {
    const tokens = await authService.refreshAuth(req.body.refreshToken);
    res.send({ ...tokens });
  } catch (error) {
    res.status(httpStatus.UNAUTHORIZED).send({ message: error.message });
  }
};

const logout = async (req, res) => {
  try {
    const accessToken = req.headers.authorization.split(' ')[1];
    await authService.logout(req.body.refreshToken, accessToken);
    res.status(httpStatus.NO_CONTENT).send();
  } catch (error) {
    res.status(httpStatus.BAD_REQUEST).send({ message: error.message });
  }
};

module.exports = {
  register,
  login,
  refreshTokens,
  logout,
};
