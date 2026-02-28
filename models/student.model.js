const mongoose = require('mongoose');

// ------------------------------------------------------------
// 1. Define the Blueprint (Schema)
// ------------------------------------------------------------
const studentSchema = new mongoose.Schema(
	{
		// --------------------------------------------------------
		// UNIQUE STUDENT ID
		// Generated ONLY after approval
		// Format: UG0012326
		// --------------------------------------------------------
		studentId: {
			type: String,
			unique: true,
			sparse: true, // Allows null while pending
			index: true,
		},

		// --------------------------------------------------------
		// APPLICATION STATUS WORKFLOW
		// --------------------------------------------------------
		status: {
			type: String,
			enum: ['pending', 'admitted', 'rejected'],
			default: 'pending',
			index: true,
		},

		// --------------------------------------------------------
		// PERSONAL INFORMATION
		// --------------------------------------------------------
		first_name: {
			type: String,
			required: true,
			trim: true,
			minlength: 2,
		},

		middle_name: {
			type: String,
			trim: true,
		},

		surname: {
			type: String,
			required: true,
			trim: true,
			minlength: 2,
			index: true,
		},
		email: {
			type: String,
			required: [true, 'Please provide an email address'],
			match: [
				/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
				'Please add a valid email',
			],
		},

		date_of_birth: {
			type: Date,
			required: true,
		},

		gender: {
			type: String,
			required: true,
			enum: ['male', 'female'],
			lowercase: true,
		},

		// --------------------------------------------------------
		// ADMISSION METADATA
		// --------------------------------------------------------
		admissionYear: {
			type: Number,
		},

		admissionDate: {
			type: Date,
		},

		// --------------------------------------------------------
		// SOFT DELETE (Future-proofing)
		// --------------------------------------------------------
		isActive: {
			type: Boolean,
			default: true,
			index: true,
		},
	},
	{
		timestamps: true,
	},
);

// ------------------------------------------------------------
// Prevent manual modification of studentId via update
// ------------------------------------------------------------
studentSchema.pre('findOneAndUpdate', function (next) {
	const update = this.getUpdate();
	if (update.studentId) delete update.studentId;
	next();
});

// ------------------------------------------------------------
// Create Model
// ------------------------------------------------------------
const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
