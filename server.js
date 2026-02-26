// 1. Import the Express tool we just installed
const express = require('express');

// 2. Initialize the Express application
const app = express();

// --- ADD THESE TWO LINES HERE ---
const connectDB = require('./config/db');
connectDB(); 
// --------------------------------

// --- Middleware Configuration ---
app.set('view engine', 'ejs');
// ... (leave the rest of the file exactly as it is)

// 3. Configure Express Settings (Middleware)
// Tell Express we will use EJS to write our HTML pages
app.set('view engine', 'ejs');

// Tell Express how to read data that users submit from forms (Crucial for your Phase 1 goal!)
app.use(express.urlencoded({extended: true}));

// Tell Express to serve static files (like CSS or images) from a folder called 'public'
app.use(express.static('public'));

// 4. Create a temporary test route
// When someone visits the home page ('/'), send them this message
app.get('/', (req, res) => {
	res.send('Your School Management System Server is Running!');
});

// 5. Student Routes (The Bridge)
// This connects to the student.routes.js file we are about to create
const studentRoutes = require('./routes/student.routes');
app.use('/students', studentRoutes);

// 6. 404 Error Handler 
// Catch-all for any URL that doesn't match the routes above
app.use((req, res) => {
    res.status(404).send('404 Error: The page you are looking for does not exist.');
});
// 7. Start the Server
// Tell the app to listen for requests on port 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
	console.log(`Server is running on http://localhost:${PORT}`);
});
