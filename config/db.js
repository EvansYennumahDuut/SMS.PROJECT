const mongoose = require('mongoose');

const connectDB = async () => {
	try {
		// We use 127.0.0.1 instead of 'localhost' to avoid that exact connection bug you experienced in the past!
		// 'school_system' is the name of your database. Mongoose will create it automatically for you.
		await mongoose.connect('mongodb://127.0.0.1:27017/school_system');

		console.log('✅ MongoDB Connected successfully!');
	} catch (error) {
		console.error('❌ MongoDB Connection Error:', error.message);
		// If it fails to connect, this line shuts down the server so it doesn't run broken
		process.exit(1);
	}
};

// Export this function so we can trigger it in server.js
module.exports = connectDB;
