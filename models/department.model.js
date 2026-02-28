const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
		},
		code: {
			type: String,
			required: true,
			trim: true,
			uppercase: true,
		},
		description: {
			type: String,
			trim: true,
		},
		faculty: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Faculty',
			required: true,
			index: true,
		},
		institution: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Institution',
			required: true,
			index: true,
		},
		isActive: {
			type: Boolean,
			default: true,
			index: true,
		},
	},
	{timestamps: true},
);

// 🔒 Compound Unique Constraints
departmentSchema.index({name: 1, institution: 1}, {unique: true});

departmentSchema.index({code: 1, institution: 1}, {unique: true});

// 🔎 Faster lookups
departmentSchema.index({faculty: 1, institution: 1});

module.exports = mongoose.model('Department', departmentSchema);
