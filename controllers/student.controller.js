// ------------------------------------------------------------
// Import Mongoose for ObjectId validation
// ------------------------------------------------------------
const mongoose = require('mongoose');

// ------------------------------------------------------------
// Student Controller
// Handles all request logic related to student operations.
// This file acts as the "middle layer" between routes and models.
// Now upgraded to support an admission workflow system.
// ------------------------------------------------------------

// Import the Student model (Database layer)
const Student = require('../models/student.model');

// ============================================================
// SECTION 1: APPLICATION SUBMISSION
// ============================================================

// ------------------------------------------------------------
// Render: Application Form
// GET /students/apply
// Displays the application form.
// No database interaction happens here.
// ------------------------------------------------------------
const getApplicationForm = (req, res) => {
	res.render('students/add');
};

// ------------------------------------------------------------
// Submit Application
// POST /students/apply
// Saves applicant with status = "pending"
// No studentId is generated at this stage.
// ------------------------------------------------------------
const submitApplication = async (req, res) => {
	try {
		const {first_name, middle_name, surname, date_of_birth, gender} =
			req.body;

		const applicant = await Student.create({
			first_name,
			middle_name,
			surname,
			date_of_birth,
			gender,
			status: 'pending', // Default workflow state
		});

		console.log(`📝 Application submitted. Temporary ID: ${applicant._id}`);

		return res.redirect('/students/applicants');
	} catch (error) {
		console.error('Error submitting application:', error.message);
		return res
			.status(400)
			.send('Failed to submit application. Please check form data.');
	}
};

// ============================================================
// SECTION 2: VIEWING RECORDS BASED ON STATUS
// ============================================================

// ------------------------------------------------------------
// Get All Admitted Students
// GET /students
// Fetches only officially admitted students.
// ------------------------------------------------------------
const getStudents = async (req, res) => {
	try {
		const students = await Student.find({status: 'admitted'}).sort({
			createdAt: -1,
		});

		res.render('students/list', {students});
	} catch (error) {
		console.error('Error retrieving students:', error.message);
		res.status(500).send('An error occurred while retrieving students.');
	}
};

// ------------------------------------------------------------
// Get All Pending Applicants
// GET /students/applicants
// Fetches only applicants awaiting approval.
// ------------------------------------------------------------
const getApplicants = async (req, res) => {
	try {
		const applicants = await Student.find({status: 'pending'}).sort({
			createdAt: -1,
		});

		res.render('students/applicants', {applicants});
	} catch (error) {
		console.error('Error retrieving applicants:', error.message);
		res.status(500).send('An error occurred while retrieving applicants.');
	}
};

// ============================================================
// SECTION 3: ADMIN DECISION ACTIONS
// ============================================================

// ------------------------------------------------------------
// Approve Applicant
// POST /students/approve/:id
// Generates UG0012326-style ID ONLY upon approval.
// ------------------------------------------------------------
const approveStudent = async (req, res) => {
	try {
		const studentObjectId = req.params.id;

		// Validate ObjectId format
		if (!mongoose.Types.ObjectId.isValid(studentObjectId)) {
			return res.status(400).send('Invalid applicant ID.');
		}

		const applicant = await Student.findById(studentObjectId);

		if (!applicant) {
			return res.status(404).send('Applicant not found.');
		}

		if (applicant.status !== 'pending') {
			return res.status(400).send('Applicant already processed.');
		}

		// --------------------------------------------------------
		// Generate Student ID
		// Format: UG + 5-digit serial + 2-digit admission year
		// Example: UG0012326
		// --------------------------------------------------------

		const shortYear = new Date().getFullYear().toString().slice(-2);

		// Find last admitted student for same admission year
		const lastStudent = await Student.findOne({
			status: 'admitted',
			studentId: {$regex: `${shortYear}$`},
		}).sort({studentId: -1});

		let nextSequence = 1;

		if (lastStudent && lastStudent.studentId) {
			const serialString = lastStudent.studentId.slice(2, -2);
			const lastSequenceNumber = parseInt(serialString, 10);

			if (!isNaN(lastSequenceNumber)) {
				nextSequence = lastSequenceNumber + 1;
			}
		}

		const formattedSequence = nextSequence.toString().padStart(5, '0');

		const newStudentId = `UG${formattedSequence}${shortYear}`;

		// Assign ID and update status
		applicant.studentId = newStudentId;
		applicant.status = 'admitted';

		await applicant.save();

		console.log(
			`✅ Applicant approved. Official Student ID: ${newStudentId}`,
		);

		return res.redirect('/students');
	} catch (error) {
		console.error('Error approving applicant:', error.message);
		return res.status(500).send('Approval failed.');
	}
};

// ------------------------------------------------------------
// Reject Applicant
// POST /students/reject/:id
// Marks applicant as rejected.
// ------------------------------------------------------------
const rejectStudent = async (req, res) => {
	try {
		const studentObjectId = req.params.id;

		if (!mongoose.Types.ObjectId.isValid(studentObjectId)) {
			return res.status(400).send('Invalid applicant ID.');
		}

		const applicant = await Student.findById(studentObjectId);

		if (!applicant) {
			return res.status(404).send('Applicant not found.');
		}

		if (applicant.status !== 'pending') {
			return res.status(400).send('Applicant already processed.');
		}

		applicant.status = 'rejected';
		await applicant.save();

		console.log(`❌ Applicant rejected: ${studentObjectId}`);

		return res.redirect('/students/applicants');
	} catch (error) {
		console.error('Error rejecting applicant:', error.message);
		return res.status(500).send('Rejection failed.');
	}
};

// ============================================================
// SECTION 4: EDIT & UPDATE RECORDS
// ============================================================

// ------------------------------------------------------------
// Render: Edit Form
// GET /students/edit/:id
// Fetches a single record and renders the edit form.
// ------------------------------------------------------------
const getEditStudent = async (req, res) => {
	try {
		const studentObjectId = req.params.id;

		if (!mongoose.Types.ObjectId.isValid(studentObjectId)) {
			return res.status(400).send('Invalid ID.');
		}

		const student = await Student.findById(studentObjectId);

		if (!student) {
			return res.status(404).send('Record not found.');
		}

		res.render('students/edit', {student});
	} catch (error) {
		console.error('Error fetching record for edit:', error.message);
		res.status(500).send('Server error.');
	}
};

// ------------------------------------------------------------
// Update Record
// POST /students/edit/:id
// Allows updating personal data but prevents modification
// of studentId and status directly.
// ------------------------------------------------------------
const updateStudent = async (req, res) => {
	try {
		const studentObjectId = req.params.id;

		if (!mongoose.Types.ObjectId.isValid(studentObjectId)) {
			return res.status(400).send('Invalid ID.');
		}

		const student = await Student.findById(studentObjectId);

		if (!student) {
			return res.status(404).send('Record not found.');
		}

		const updateData = {};

		if (req.body.first_name) updateData.first_name = req.body.first_name;
		if (req.body.middle_name) updateData.middle_name = req.body.middle_name;
		if (req.body.surname) updateData.surname = req.body.surname;
		if (req.body.date_of_birth)
			updateData.date_of_birth = req.body.date_of_birth;
		if (req.body.gender) updateData.gender = req.body.gender;

		// Explicitly prevent manipulation of controlled fields
		delete updateData.studentId;
		delete updateData.status;

		await Student.findByIdAndUpdate(studentObjectId, updateData, {
			new: true,
			runValidators: true,
		});

		console.log(
			`📝 Record updated: ${studentObjectId} at ${new Date().toISOString()}`,
		);

		// Redirect appropriately
		if (student.status === 'pending') {
			return res.redirect('/students/applicants');
		}

		return res.redirect('/students');
	} catch (error) {
		console.error('Error updating record:', error.message);
		res.status(400).send('Failed to update record.');
	}
};

// ============================================================
// SECTION 5: DELETE RECORD
// ============================================================

// ------------------------------------------------------------
// Delete Record
// POST /students/delete/:id
// Permanently removes record from database.
// (Can later be upgraded to soft delete)
// ------------------------------------------------------------
const deleteStudent = async (req, res) => {
	try {
		const studentObjectId = req.params.id;

		if (!mongoose.Types.ObjectId.isValid(studentObjectId)) {
			return res.status(400).send('Invalid ID.');
		}

		const deletedStudent = await Student.findByIdAndDelete(studentObjectId);

		if (!deletedStudent) {
			return res.status(404).send('Record not found.');
		}

		console.log(`🗑️ Record deleted: ${studentObjectId}`);
		return res.redirect('/students');
	} catch (error) {
		console.error('Error deleting record:', error.message);
		return res.status(500).send('Failed to delete record.');
	}
};

// ============================================================
// EXPORT CONTROLLER METHODS
// ============================================================
module.exports = {
	getApplicationForm,
	submitApplication,
	getStudents,
	getApplicants,
	approveStudent,
	rejectStudent,
	getEditStudent,
	updateStudent,
	deleteStudent,
};
