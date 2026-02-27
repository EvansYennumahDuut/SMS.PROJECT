const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, 'Please provide a name'],
			trim: true,
		},

		email: {
			type: String,
			required: [true, 'Please provide an email'],
			unique: true,
			lowercase: true, // 🔐 Normalize emails
			index: true,
			match: [
				/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,})+$/,
				'Please provide a valid email address',
			],
		},

		password: {
			type: String,
			required: [true, 'Please provide a password'],
			minlength: 6,
			select: false, // 🔐 Never return password by default
		},

		role: {
			type: String,
			enum: ['admin', 'teacher', 'student', 'accountant'],
			default: 'student',
			index: true,
		},

		isActive: {
			type: Boolean,
			default: true,
		},
	
		admissionStatus: {
			type: String,
			enum: ['pending', 'under_review', 'approved', 'rejected'],
			default: 'pending',
		},

		// 🔁 Force password change on first login (important for hybrid workflow)
		mustChangePassword: {
			type: Boolean,
			default: false,
		},

		// Optional links to domain profiles
		linkedStudent: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Student',
			default: null,
		},

		linkedTeacher: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Teacher',
			default: null,
		},
	},
	{timestamps: true},
);

// ============================================================
// 🔐 SECURITY MIDDLEWARE: Hash password before saving
// ============================================================
// Removed 'next' from the arguments, because async handles it automatically!
userSchema.pre('save', async function () {
	// If the password hasn't been modified, exit the function early
	if (!this.isModified('password')) {
		return; 
	}

	const salt = await bcrypt.genSalt(12); 
	this.password = await bcrypt.hash(this.password, salt);
});
// ============================================================
// 🔐 SECURITY METHOD: Compare login password with DB hash
// ============================================================
userSchema.methods.matchPassword = async function (enteredPassword) {
	return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
