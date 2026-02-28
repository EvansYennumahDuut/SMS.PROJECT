const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
			// 🚨 lowercase removed so "School of Science" stays capitalized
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

// 🔒 Compound Unique Indexes (Multi-Institution Safe)
facultySchema.index({name: 1, institution: 1}, {unique: true});

facultySchema.index({code: 1, institution: 1}, {unique: true});

module.exports = mongoose.model('Faculty', facultySchema);
