const express = require('express');
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { validate, userRegistrationSchema, userLoginSchema, userUpdateSchema } = require('../utils/validation');

const router = express.Router();

// Public routes
router.post('/register', authLimiter, validate(userRegistrationSchema), register);
router.post('/login', authLimiter, validate(userLoginSchema), login);

// Protected routes
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, validate(userUpdateSchema), updateProfile);
router.put('/change-password', authenticate, changePassword);

module.exports = router;
