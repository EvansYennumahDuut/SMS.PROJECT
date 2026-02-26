const mongoose = require('mongoose');
const Student = require('../models/student.model');

// ============================================================
// SECTION 1: APPLICATION SUBMISSION
// ============================================================

// POST /api/students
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
			status: 'pending',
		});

		return res.status(201).json({
			success: true,
			message: 'Application submitted successfully.',
			data: applicant,
		});
	} catch (error) {
		console.error('Error submitting application:', error.message);
		return res.status(400).json({
			success: false,
			message: 'Failed to submit application. Please check form data.',
			error: error.message,
		});
	}
};

// ============================================================
// SECTION 2: VIEWING RECORDS BASED ON STATUS (WITH PAGINATION)
// ============================================================

// GET /api/students?page=1&limit=10&search=keyword
const getStudents = async (req, res) => {
	try {
		// 1. Filtering (Search by name or ID)
		const keyword = req.query.search
			? {
					$or: [
						{first_name: {$regex: req.query.search, $options: 'i'}},
						{surname: {$regex: req.query.search, $options: 'i'}},
						{studentId: {$regex: req.query.search, $options: 'i'}},
					],
				}
			: {};

		const query = {status: 'admitted', ...keyword};

		// 2. Pagination Math
		const page = parseInt(req.query.page, 10) || 1;
		const limit = parseInt(req.query.limit, 10) || 10;
		const skip = (page - 1) * limit;

		// 3. Database Execution
		const students = await Student.find(query)
			.sort({createdAt: -1})
			.skip(skip)
			.limit(limit);

		const total = await Student.countDocuments(query);

		res.status(200).json({
			success: true,
			message: 'Admitted students retrieved successfully.',
			count: students.length,
			pagination: {
				totalRecords: total,
				currentPage: page,
				totalPages: Math.ceil(total / limit),
			},
			data: students,
		});
	} catch (error) {
		console.error('Error retrieving students:', error.message);
		res.status(500).json({success: false, message: 'Server error.'});
	}
};

// GET /api/students/applicants?page=1&limit=10&search=keyword
const getApplicants = async (req, res) => {
	try {
		// 1. Filtering (Applicants don't have studentIds yet, so only search names)
		const keyword = req.query.search
			? {
					$or: [
						{first_name: {$regex: req.query.search, $options: 'i'}},
						{surname: {$regex: req.query.search, $options: 'i'}},
					],
				}
			: {};

		const query = {status: 'pending', ...keyword};

		// 2. Pagination Math
		const page = parseInt(req.query.page, 10) || 1;
		const limit = parseInt(req.query.limit, 10) || 10;
		const skip = (page - 1) * limit;

		// 3. Database Execution
		const applicants = await Student.find(query)
			.sort({createdAt: -1})
			.skip(skip)
			.limit(limit);

		const total = await Student.countDocuments(query);

		res.status(200).json({
			success: true,
			message: 'Pending applicants retrieved successfully.',
			count: applicants.length,
			pagination: {
				totalRecords: total,
				currentPage: page,
				totalPages: Math.ceil(total / limit),
			},
			data: applicants,
		});
	} catch (error) {
		console.error('Error retrieving applicants:', error.message);
		res.status(500).json({success: false, message: 'Server error.'});
	}
};

// ============================================================
// SECTION 3: ADMIN DECISION ACTIONS
// ============================================================

// PATCH /api/students/:id/approve
const approveStudent = async (req, res) => {
	try {
		const studentObjectId = req.params.id;

		if (!mongoose.Types.ObjectId.isValid(studentObjectId)) {
			return res
				.status(400)
				.json({
					success: false,
					message: 'Invalid applicant ID format.',
				});
		}

		const applicant = await Student.findById(studentObjectId);

		if (!applicant)
			return res
				.status(404)
				.json({success: false, message: 'Applicant not found.'});
		if (applicant.status !== 'pending')
			return res
				.status(400)
				.json({
					success: false,
					message: 'Applicant already processed.',
				});

		const shortYear = new Date().getFullYear().toString().slice(-2);
		const lastStudent = await Student.findOne({
			status: 'admitted',
			studentId: {$regex: `${shortYear}$`},
		}).sort({studentId: -1});

		let nextSequence = 1;
		if (lastStudent && lastStudent.studentId) {
			const serialString = lastStudent.studentId.slice(2, -2);
			const lastSequenceNumber = parseInt(serialString, 10);
			if (!isNaN(lastSequenceNumber))
				nextSequence = lastSequenceNumber + 1;
		}

		const newStudentId = `UG${nextSequence.toString().padStart(5, '0')}${shortYear}`;

		applicant.studentId = newStudentId;
		applicant.status = 'admitted';
		await applicant.save();

		return res.status(200).json({
			success: true,
			message: 'Applicant approved successfully.',
			data: applicant,
		});
	} catch (error) {
		console.error('Error approving applicant:', error.message);
		return res
			.status(500)
			.json({success: false, message: 'Approval failed.'});
	}
};

// PATCH /api/students/:id/reject
const rejectStudent = async (req, res) => {
	try {
		const studentObjectId = req.params.id;

		if (!mongoose.Types.ObjectId.isValid(studentObjectId)) {
			return res
				.status(400)
				.json({success: false, message: 'Invalid applicant ID.'});
		}

		const applicant = await Student.findById(studentObjectId);

		if (!applicant)
			return res
				.status(404)
				.json({success: false, message: 'Applicant not found.'});
		if (applicant.status !== 'pending')
			return res
				.status(400)
				.json({
					success: false,
					message: 'Applicant already processed.',
				});

		applicant.status = 'rejected';
		await applicant.save();

		return res.status(200).json({
			success: true,
			message: 'Applicant rejected successfully.',
			data: applicant,
		});
	} catch (error) {
		return res
			.status(500)
			.json({success: false, message: 'Rejection failed.'});
	}
};

// ============================================================
// SECTION 4: EDIT & DELETE RECORDS
// ============================================================

// PATCH /api/students/:id
const updateStudent = async (req, res) => {
	try {
		const studentObjectId = req.params.id;

		if (!mongoose.Types.ObjectId.isValid(studentObjectId)) {
			return res
				.status(400)
				.json({success: false, message: 'Invalid ID.'});
		}

		const updateData = {};
		if (req.body.first_name) updateData.first_name = req.body.first_name;
		if (req.body.middle_name) updateData.middle_name = req.body.middle_name;
		if (req.body.surname) updateData.surname = req.body.surname;
		if (req.body.date_of_birth)
			updateData.date_of_birth = req.body.date_of_birth;
		if (req.body.gender) updateData.gender = req.body.gender;

		delete updateData.studentId;
		delete updateData.status;

		const updatedStudent = await Student.findByIdAndUpdate(
			studentObjectId,
			updateData,
			{new: true, runValidators: true},
		);

		if (!updatedStudent)
			return res
				.status(404)
				.json({success: false, message: 'Record not found.'});

		return res.status(200).json({
			success: true,
			message: 'Student updated successfully.',
			data: updatedStudent,
		});
	} catch (error) {
		res.status(400).json({
			success: false,
			message: 'Failed to update record.',
		});
	}
};

// DELETE /api/students/:id
const deleteStudent = async (req, res) => {
	try {
		const studentObjectId = req.params.id;

		if (!mongoose.Types.ObjectId.isValid(studentObjectId)) {
			return res
				.status(400)
				.json({success: false, message: 'Invalid ID.'});
		}

		const deletedStudent = await Student.findByIdAndDelete(studentObjectId);

		if (!deletedStudent)
			return res
				.status(404)
				.json({success: false, message: 'Record not found.'});

		return res.status(200).json({
			success: true,
			message: 'Student deleted successfully.',
			data: null,
		});
	} catch (error) {
		return res
			.status(500)
			.json({success: false, message: 'Failed to delete record.'});
	}
};

module.exports = {
	submitApplication,
	getStudents,
	getApplicants,
	approveStudent,
	rejectStudent,
	updateStudent,
	deleteStudent,
};
