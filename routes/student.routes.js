// ============================================================
// IMPORTS
// ============================================================
const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');

// 🛡️ Security Middlewares
const protect = require('../middleware/authenticate.middleware');
const authorize = require('../middleware/authorize.middleware');

// ============================================================
// BASE ROUTE: /api/students
// ============================================================

// ============================================================
// 1️⃣ PUBLIC ROUTES
// ============================================================
// These routes DO NOT require authentication
// ------------------------------------------------------------

// Student Application Submission
router.post('/', studentController.submitApplication);

// ============================================================
// 2️⃣ PROTECTED ROUTES
// ============================================================
// All routes below require authentication
// We isolate them in a separate router to prevent accidental exposure
// ------------------------------------------------------------

const protectedRouter = express.Router();

// Apply authentication middleware to ALL protected routes
protectedRouter.use(protect);

// ============================================================
// 3️⃣ DIRECTORY ACCESS
// ============================================================

// View Admitted Students
// Accessible by: Admin, Teacher, Accountant
protectedRouter.get(
	'/',
	authorize('admin', 'teacher', 'accountant'),
	studentController.getStudents,
);

// View Pending Applicants
// Accessible by: Admin only
protectedRouter.get(
	'/applicants',
	authorize('admin'),
	studentController.getApplicants,
);

// ============================================================
// 4️⃣ ADMIN WORKFLOW ACTIONS
// ============================================================

// Approve Student
protectedRouter.patch(
	'/:id/approve',
	authorize('admin'),
	studentController.approveStudent,
);

// Reject Student
protectedRouter.patch(
	'/:id/reject',
	authorize('admin'),
	studentController.rejectStudent,
);

// ============================================================
// 5️⃣ RECORD MANAGEMENT
// ============================================================

// Update Student Record
protectedRouter.patch(
	'/:id',
	authorize('admin'),
	studentController.updateStudent,
);

// Delete Student Record
protectedRouter.delete(
	'/:id',
	authorize('admin'),
	studentController.deleteStudent,
);

// ============================================================
// ATTACH PROTECTED ROUTER
// ============================================================
// Mount protected routes under same base path
router.use('/', protectedRouter);

module.exports = router;
