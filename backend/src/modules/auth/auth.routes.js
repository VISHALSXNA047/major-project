const express = require('express');
const validate = require('../../common/middleware/validate');
const authValidation = require('./auth.validation');
const authController = require('./auth.controller');
const auth = require('../../common/middleware/auth.middleware');

const router = express.Router();

// Admin-controlled registration (protected route)
router.post('/register', auth('ADMIN'), validate(authValidation.register), authController.register);

router.post('/login', validate(authValidation.login), authController.login);
router.post('/refresh-tokens', validate(authValidation.refreshTokens), authController.refreshTokens);
router.post('/logout', validate(authValidation.refreshTokens), authController.logout);

module.exports = router;
