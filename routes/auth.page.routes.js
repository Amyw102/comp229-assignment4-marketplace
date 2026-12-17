const express = require('express');
const authController = require('../controllers/auth.controller');
const { verifyToken } = require('../middleware/auth.middleware');

const router = express.Router();

// Login and registration forms.
router.get('/login', authController.showLogin);
router.post('/login', authController.loginPage);
router.get('/register', authController.showRegister);
router.post('/register', authController.registerPage);

// Logout clears the JWT cookie and returns to the storefront.
router.post('/logout', authController.logoutPage);

// Protected account page: guests are redirected to /login.
router.get('/dashboard', verifyToken, authController.dashboardPage);

module.exports = router;
