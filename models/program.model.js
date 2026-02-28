const mongoose = require('mongoose');

const programSchema = new mongoose.Schema(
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
		durationInYears: {
			type: Number,
			required: true,
			min: 1,
			max: 7,
		},
		department: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'Department',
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

// 🔒 Compound Unique Indexes
programSchema.index({name: 1, institution: 1}, {unique: true});

programSchema.index({code: 1, institution: 1}, {unique: true});

// 🔎 Faster queries
programSchema.index({department: 1, institution: 1});

module.exports = mongoose.model('Program', programSchema);
