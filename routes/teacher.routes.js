const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacher.controller');

// 🛡️ Security Middlewares
const protect = require('../middleware/authenticate.middleware');
const authorize = require('../middleware/authorize.middleware');

// ============================================================
// BASE ROUTE: /api/teachers
// ============================================================

// All teacher routes are highly sensitive and require authentication
const protectedRouter = express.Router();
protectedRouter.use(protect);

// ------------------------------------------------------------
// 1️⃣ DIRECTORY ACCESS
// ------------------------------------------------------------
// Accessible by: Admin, Accountant (for payroll), and other Teachers
protectedRouter.get(
	'/',
	authorize('admin', 'accountant', 'teacher'),
	teacherController.getTeachers,
);

// ------------------------------------------------------------
// 2️⃣ HR / ADMIN WORKFLOW ACTIONS
// ------------------------------------------------------------
// Create Teacher (Accessible by: Admin ONLY)
protectedRouter.post('/', authorize('admin'), teacherController.createTeacher);

// Update Teacher Profile (Accessible by: Admin ONLY)
protectedRouter.patch(
	'/:id',
	authorize('admin'),
	teacherController.updateTeacher,
);

// Offboard/Delete Teacher (Accessible by: Admin ONLY)
protectedRouter.delete(
	'/:id',
	authorize('admin'),
	teacherController.deleteTeacher,
);

// ============================================================
// ATTACH PROTECTED ROUTER
// ============================================================
router.use('/', protectedRouter);

module.exports = router;
