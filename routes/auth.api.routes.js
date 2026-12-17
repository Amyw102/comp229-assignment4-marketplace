const express = require('express');
const authController = require('../controllers/auth.controller');
const { verifyToken } = require('../middleware/auth.middleware');

const router = express.Router();

// POST /api/auth/register — create an account and return a signed JWT.
router.post('/register', authController.apiRegister);

// POST /api/auth/login — exchange email + password for a JWT.
router.post('/login', authController.apiLogin);

// GET /api/auth/me — protected: requires a valid Bearer token (or cookie).
router.get('/me', verifyToken, authController.apiMe);

// POST /api/auth/logout — clears the auth cookie; clients discard their token.
router.post('/logout', authController.apiLogout);

module.exports = router;
