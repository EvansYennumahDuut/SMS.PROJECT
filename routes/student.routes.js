const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');

// ============================================================
// PHASE 1: APPLICATION SUBMISSION (Public Facing)
// ============================================================

// GET form to apply
router.get('/apply', studentController.getApplicationForm);

// POST submitted application
router.post('/apply', studentController.submitApplication);

// ============================================================
// PHASE 2: ADMIN DIRECTORIES (Viewing Data)
// ============================================================

// GET admitted students directory
router.get('/', studentController.getStudents);

// GET pending applicants directory
router.get('/applicants', studentController.getApplicants);

// ============================================================
// PHASE 3: ADMIN WORKFLOW ACTIONS (Approve / Reject)
// ============================================================

// POST approve a student (Generates the UG ID)
router.post('/approve/:id', studentController.approveStudent);

// POST reject a student
router.post('/reject/:id', studentController.rejectStudent);

// ============================================================
// PHASE 4: RECORD MANAGEMENT (Edit / Delete)
// ============================================================

// GET edit form for a specific record
router.get('/edit/:id', studentController.getEditStudent);

// POST update the record
router.post('/edit/:id', studentController.updateStudent);

// POST delete a record permanently
router.post('/delete/:id', studentController.deleteStudent);

module.exports = router;
