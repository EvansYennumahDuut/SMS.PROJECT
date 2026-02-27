const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// 🛡️ Security Middleware
const protect = require('../middleware/authenticate.middleware');

// ============================================================
// 1️⃣ PUBLIC ROUTES
// ============================================================

// POST /api/auth/register
router.post('/register', authController.registerUser);

// POST /api/auth/login
router.post('/login', authController.loginUser);

// ============================================================
// 2️⃣ PROTECTED ROUTES
// ============================================================

// PATCH /api/auth/update-password
// Requires a valid JWT token in the Authorization header
router.patch('/update-password', protect, authController.updatePassword);

module.exports = router;
