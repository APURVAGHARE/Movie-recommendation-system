const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');


const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', // Replace with your MySQL username
    password: 'Sumin@16', // Replace with your MySQL password
    database: 'movies' // Replace with your database name
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Function to fetch movie details from OMDb API
async function fetchMovieDetails(movieName) {
    const apiKey = 'a26f2482'; // Replace with your OMDb API key
    const url = `http://www.omdbapi.com/?apikey=${apiKey}&t=${encodeURIComponent(movieName)}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        console.log('OMDb API Response:', data); // Log the response

        if (data.Response === 'True') {
            return {
                poster_url: data.Poster && data.Poster !== 'N/A' ? data.Poster : 'https://via.placeholder.com/200x300',
                description: data.Plot || 'No description available',
                age_rating: data.Rated || 'Not rated'
            };
        } else {
            console.log(`No details found for ${movieName}`);
            return null;
        }
    } catch (error) {
        console.error('Error fetching movie details:', error);
        return null;
    }
}

// Sign Up Endpoint
app.post("/signup", (req, res) => {
    const { username, password } = req.body;
    console.log("Signup request received:", { username, password }); // Debug

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    const query = "INSERT INTO users (username, password) VALUES (?, ?)";
    db.query(query, [username, password], (err, result) => {
        if (err) {
            console.error("Database error:", err); // Debug
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: "Username already exists" });
            }
            return res.status(500).json({ message: "Internal server error" });
        }
        console.log("User created successfully:", result); // Debug
        res.status(201).json({ message: "User created successfully" });
    });
});

// Login Endpoint
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    console.log("Login request received:", { username, password }); // Debug

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    const query = "SELECT * FROM users WHERE username = ? AND password = ?";

    db.query(query, [username, password], (err, result) => {
        if (err) {
            console.error("Database error:", err); // Debug
            return res.status(500).json({ message: "Internal server error" });
        }

        if (result.length === 0) {
            console.log("Invalid credentials for username:", username); // Debug
            return res.status(400).json({ message: "Invalid credentials" });
        }

        console.log("Login successful for username:", username); // Debug
        res.status(200).json({ message: "Login successful", username });
    });
});

// Add this with your other endpoints in server.js
// Submit Rating Endpoint
app.post("/submit-rating", (req, res) => {
    const { username, rating, feedback } = req.body;
    
    // Validate required fields
    if (!username || !rating) {
        return res.status(400).json({ 
            success: false, 
            message: "Username and rating are required" 
        });
    }

    // Convert rating to number if it's a string
    const ratingValue = typeof rating === 'string' ? parseInt(rating) : rating;

    const query = `
        INSERT INTO ratings (username, rating, feedback, created_at) 
        VALUES (?, ?, ?, NOW())
    `;
    
    db.query(query, [username, ratingValue, feedback || null], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ 
                success: false, 
                message: "Failed to save rating",
                error: err.message 
            });
        }
        
        res.status(201).json({ 
            success: true, 
            message: "Rating submitted successfully",
            ratingId: result.insertId 
        });
    });
});

// API endpoint to fetch movie recommendations
app.get('/get-recommendations', async (req, res) => {
    const { type, ott, language, genre } = req.query;

    // Validate required query parameters
    if (!type || !ott || !language || !genre) {
        return res.status(400).json({ error: 'Missing required query parameters: type, ott, language, genre' });
    }

    // Query to fetch recommendations from the database
    const query = `
        SELECT movie_name
        FROM ${genre}_movies_webseries
        WHERE movie_type = ? AND ott_platform = ? AND language = ?
    `;

    // Execute the query
    db.query(query, [type, ott, language], async (err, results) => {
        if (err) {
            console.error('Error executing query:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: 'No recommendations found for the selected criteria' });
        }

        // Fetch details for each movie
        const recommendations = await Promise.all(
            results.map(async (movie) => {
                const movieDetails = await fetchMovieDetails(movie.movie_name);
                return {
                    ...movie,
                    poster_url: movieDetails ? movieDetails.poster_url : 'https://via.placeholder.com/200x300',
                    description: movieDetails ? movieDetails.description : 'No description available',
                    age_rating: movieDetails ? movieDetails.age_rating : 'Not rated'
                };
            })
        );

        // Return the results with details
        res.json(recommendations);
    });
});

// Add favorite endpoint
app.post('/add-favorite', (req, res) => {
    const { username, movie_name, poster_url } = req.body;
    
    if (!username || !movie_name) {
        return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const movie_id = movie_name.replace(/\s+/g, '_').toLowerCase();
    
    const query = `
        INSERT INTO favorites (username, movie_id, movie_name, poster_url) 
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE movie_name = VALUES(movie_name), poster_url = VALUES(poster_url)
    `;
    
    db.query(query, [username, movie_id, movie_name, poster_url], (err, result) => {
        if (err) {
            console.error('Error adding favorite:', err);
            return res.status(500).json({ success: false, message: "Database error" });
        }
        res.json({ success: true, message: "Added to favorites!" });
    });
});

// Update your get-favorites endpoint in server.js
app.get('/get-favorites', (req, res) => {
    const { username } = req.query;
    
    console.log('Received request for favorites from:', username); // Debug log
    
    if (!username) {
        console.log('No username provided');
        return res.status(400).json({ error: "Username is required" });
    }

    const query = 'SELECT movie_id, movie_name, poster_url FROM favorites WHERE username = ?';
    
    db.query(query, [username], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: "Database error", details: err.message });
        }
        
        console.log(`Found ${results.length} favorites for ${username}`); // Debug log
        res.json(results);
    });
});

// Remove favorite endpoint
app.post('/remove-favorite', (req, res) => {
    const { username, movie_id } = req.body;
    
    if (!username || !movie_id) {
        return res.status(400).json({ success: false, error: "Username and movie_id are required" });
    }

    const query = 'DELETE FROM favorites WHERE username = ? AND movie_id = ?';
    
    db.query(query, [username, movie_id], (err, result) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, error: "Database error" });
        }
        res.json({ success: true, message: "Favorite removed" });
    });
});


// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});