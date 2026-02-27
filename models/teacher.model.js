const mongoose = require('mongoose');

// ============================================================
// 🍎 TEACHER SCHEMA
// Purpose: Stores the professional profile of a staff member.
// Linked 1-to-1 with a User account for authentication.
// ============================================================

const teacherSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			unique: true, // One login account = One teacher profile
		},
		employeeId: {
			type: String,
			required: true,
			unique: true, // e.g., TCH-26-001
		},
		title: {
			type: String,
			required: [true, 'Please provide a title'],
			enum: ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.'],
		},
		firstName: {
			type: String,
			required: [true, 'Please provide a first name'],
			trim: true,
		},
		lastName: {
			type: String,
			required: [true, 'Please provide a last name'],
			trim: true,
		},
		department: {
			type: String,
			required: [true, 'Please specify a department'],
			trim: true,
		},
		phone: {
			type: String,
			required: [true, 'Please provide a phone number'],
		},
	},
	{
		timestamps: true,
	},
);

module.exports = mongoose.model('Teacher', teacherSchema);
