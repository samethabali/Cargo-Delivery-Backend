const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const authorize = require('../middleware/auth.middleware');

// Register
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Geçerli bir email girin'),
    body('password').isLength({ min: 6 }).withMessage('Şifre en az 6 karakter olmalı'),
    body('full_name').notEmpty().withMessage('İsim gerekli'),
    body('role').isIn(['customer', 'courier', 'manager', 'admin']).withMessage('Geçersiz rol')
  ],
  authController.register
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Geçerli bir email girin'),
    body('password').notEmpty().withMessage('Şifre gerekli')
  ],
  authController.login
);

// Get Current User
router.get(
  '/me', 
  authorize(),
  authController.getCurrentUser
);

// Logout
router.post('/logout', authController.logout);

module.exports = router;