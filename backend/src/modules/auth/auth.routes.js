const express = require('express');
const validate = require('../../common/middleware/validate');
const authValidation = require('./auth.validation');
const authController = require('./auth.controller');
const auth = require('../../common/middleware/auth.middleware');

const router = express.Router();

// Public routes
router.post('/login', validate(authValidation.login), authController.login);
router.post('/refresh-tokens', validate(authValidation.refreshTokens), authController.refreshTokens);
router.post('/forgot-password', validate(authValidation.forgotPassword), authController.forgotPassword);
router.post('/reset-password', validate(authValidation.resetPassword), authController.resetPassword);
router.post('/verify-email', validate(authValidation.verifyEmail), authController.verifyEmail);

// Admin-controlled registration (protected route)
router.post('/register', auth('ADMIN'), validate(authValidation.register), authController.register);

// Protected routes
router.post('/logout', validate(authValidation.refreshTokens), authController.logout);
router.post('/send-verification-email', auth(), authController.sendVerificationEmail);

module.exports = router;
