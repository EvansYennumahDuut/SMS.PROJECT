const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');

// 🛡️ Import our brand new security guards
const {protect, authorize} = require('../middleware/auth.middleware');

// ============================================================
// PHASE 3: SECURED RESTful API Routes
// Base URL: /api/students
// ============================================================

// ------------------------------------------------------------
// 1. APPLICATION SUBMISSION (🔓 Public facing)
// ------------------------------------------------------------
// Anyone can submit an application. No token required.
router.post('/', studentController.submitApplication);

// ------------------------------------------------------------
// 2. VIEWING DIRECTORIES (🔐 Protected)
// ------------------------------------------------------------
// GET Admitted Students - Admins, Teachers, and Accountants can view
router.get(
	'/',
	protect,
	authorize('admin', 'teacher', 'accountant'),
	studentController.getStudents,
);

// GET Pending Applicants - ONLY Admins can view pending applications
router.get(
	'/applicants',
	protect,
	authorize('admin'),
	studentController.getApplicants,
);

// ------------------------------------------------------------
// 3. ADMIN WORKFLOW ACTIONS (🔐 Strictly Admin)
// ------------------------------------------------------------
// PATCH Approve Student
router.patch(
	'/:id/approve',
	protect,
	authorize('admin'),
	studentController.approveStudent,
);

// PATCH Reject Student
router.patch(
	'/:id/reject',
	protect,
	authorize('admin'),
	studentController.rejectStudent,
);

// ------------------------------------------------------------
// 4. RECORD MANAGEMENT (🔐 Strictly Admin)
// ------------------------------------------------------------
// PATCH Update Record
router.patch(
	'/:id',
	protect,
	authorize('admin'),
	studentController.updateStudent,
);

// DELETE Record Permanently
router.delete(
	'/:id',
	protect,
	authorize('admin'),
	studentController.deleteStudent,
);

module.exports = router;
