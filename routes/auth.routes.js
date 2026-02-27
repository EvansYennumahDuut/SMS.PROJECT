const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const validate = require('../middleware/validate.middleware');
const {
	registerSchema,
	loginSchema,
	updatePasswordSchema,
} = require('../validations/auth.validation');

// 🛡️ Security Middleware
const protect = require('../middleware/authenticate.middleware');

// ============================================================
// 1️⃣ PUBLIC ROUTES
// ============================================================

// POST /api/v1/auth/register
router.post('/register', validate(registerSchema), authController.registerUser);

// POST /api/v1/auth/login
// 🚨 FIX 1: Changed 'loginUser' to 'authController.loginUser' to prevent a crash
router.post('/login', validate(loginSchema), authController.loginUser);

// ============================================================
// 2️⃣ PROTECTED ROUTES
// ============================================================

// PATCH /api/v1/auth/update-password
// Requires a valid JWT token in the Authorization header
// 🚨 FIX 2: Injected validate(updatePasswordSchema) to silence the editor warning and secure the route
router.patch(
	'/update-password',
	protect,
	validate(updatePasswordSchema),
	authController.updatePassword,
);

module.exports = router;
