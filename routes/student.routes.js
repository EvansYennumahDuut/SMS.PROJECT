// ============================================================
// IMPORTS
// ============================================================
const express = require('express');
const router = express.Router();

const studentController = require('../controllers/student.controller');

// 🛡️ Security Middlewares
const protect = require('../middleware/authenticate.middleware');
const authorize = require('../middleware/authorize.middleware');

// 🛡️ Validation Middlewares
const validate = require('../middleware/validate.middleware');
const {
	submitApplicationSchema,
	getStudentsSchema,
	updateStudentSchema,
	idParamSchema,
} = require('../validations/student.validation');

// ============================================================
// 1️⃣ PUBLIC ROUTES
// ============================================================

// POST /api/v1/students
router.post(
	'/',
	validate(submitApplicationSchema),
	studentController.submitApplication,
);

// ============================================================
// 🛡️ AUTHENTICATION WALL
// ============================================================
router.use(protect);

// ============================================================
// 2️⃣ DIRECTORY ACCESS
// ============================================================

// GET /api/v1/students
router.get(
	'/',
	authorize('admin', 'teacher', 'accountant'),
	validate(getStudentsSchema),
	studentController.getStudents,
);

// GET /api/v1/students/applicants
router.get(
	'/applicants',
	authorize('admin'),
	validate(getStudentsSchema),
	studentController.getApplicants,
);

// ============================================================
// 3️⃣ ADMIN WORKFLOW
// ============================================================

router.patch(
	'/:id/approve',
	authorize('admin'),
	validate(idParamSchema),
	studentController.approveStudent,
);

router.patch(
	'/:id/reject',
	authorize('admin'),
	validate(idParamSchema),
	studentController.rejectStudent,
);

// ============================================================
// 4️⃣ RECORD MANAGEMENT
// ============================================================

router
	.route('/:id')
	.patch(
		authorize('admin'),
		// 🚨 FIX: Using the single combined schema to protect both params and body!
		validate(updateStudentSchema),
		studentController.updateStudent,
	)
	.delete(
		authorize('admin'),
		validate(idParamSchema),
		studentController.deleteStudent,
	);

module.exports = router;
