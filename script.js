const API_KEY = "38a84eaca8cbce43ece6a4f7f05e022d";
const BASE_URL = "https://api.themoviedb.org/3";

// DOM Elements
const signUpModal = document.getElementById("signUpModal");
const ratingModal = document.getElementById("ratingModal");
const logoutMessage = document.getElementById("logout-message");

// Initialize the app
function init() {
    checkLogoutMessage();
    checkAuthStatus();
    if (shouldFetchTrendingMovies()) {
        fetchTrendingMovies();
    }
}

// Check for logout message in URL
function checkLogoutMessage() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('logout') === 'success') {
        logoutMessage.style.display = 'block';
        logoutMessage.textContent = 'Logged out successfully!';
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

// Check if user is authenticated
function checkAuthStatus() {
    const username = localStorage.getItem("username");
    if (username) {
        updateProfile(username);
    }
}

// Determine if trending movies should be fetched
function shouldFetchTrendingMovies() {
    return window.location.pathname.includes("index.html") || 
           window.location.pathname === "/";
}

// Modal Functions
function openSignUpModal() {
    signUpModal.style.display = "block";
}

function closeSignUpModal() {
    signUpModal.style.display = "none";
}

function openRatingModal() {
    ratingModal.style.display = "block";
}

function closeRatingModal() {
    ratingModal.style.display = "none";
}

// Authentication Functions
async function signUp() {
    const username = document.getElementById("signup-username").value;
    const password = document.getElementById("signup-password").value;

    if (!username || !password) {
        alert("Please enter both username and password.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (response.ok) {
            alert("Account created successfully! Please log in.");
            closeSignUpModal();
        } else {
            alert(data.message || "Sign up failed.");
        }
    } catch (error) {
        console.error("Signup error:", error);
        alert("An error occurred during sign up.");
    }
}

async function login() {
    const username = document.getElementById("login-username").value;
    const password = document.getElementById("login-password").value;

    if (!username || !password) {
        alert("Please enter both username and password.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("username", username);
            updateProfile(username);
            alert("Login successful!");
            window.location.href = "genres.html";
        } else {
            alert(data.message || "Login failed.");
        }
    } catch (error) {
        console.error("Login error:", error);
        alert("An error occurred during login.");
    }
}

function signOut() {
    localStorage.removeItem("username");
    window.location.href = "index.html?logout=success";
}

function updateProfile(username) {
    const profileCircle = document.getElementById("user-profile");
    const profileInitial = document.getElementById("profile-initial");
    
    if (profileCircle && profileInitial) {
        profileCircle.style.display = "flex";
        profileInitial.textContent = username.charAt(0).toUpperCase();
    }
}

// Movie Functions
function fetchTrendingMovies() {
    fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`)
        .then(response => response.json())
        .then(data => displayTrendingMovies(data.results))
        .catch(error => {
            console.error("Error fetching movies:", error);
            document.getElementById("trending-movies").innerHTML = 
                "<p>Failed to load trending movies. Please try again later.</p>";
        });
}

function displayTrendingMovies(movies) {
    const container = document.getElementById("trending-movies");
    if (!container) return;

    container.innerHTML = movies
        .filter(movie => movie.poster_path)
        .map(movie => `
            <div class="movie">
                <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}">
                <h3>${movie.title}</h3>
                <p>⭐ ${movie.vote_average.toFixed(1)}</p>
            </div>
        `)
        .join("");
}

// Rating Functions
let selectedRating = 0;

function rate(rating) {
    selectedRating = rating;
    document.querySelectorAll(".stars span").forEach((star, index) => {
        star.classList.toggle("active", index < rating);
    });
}

async function submitRating() {
    const feedback = document.getElementById("feedback").value;
    const username = localStorage.getItem("username");

    if (selectedRating === 0) {
        alert("Please select a rating.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/submit-rating", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                username, 
                rating: selectedRating, 
                feedback: feedback || null 
            }),
        });

        if (!response.ok) {
            throw new Error("Failed to submit rating");
        }

        const result = await response.json();
        alert(result.message || "Thank you for your feedback!");
        closeRatingModal();
        
        // Clear the form
        document.getElementById("feedback").value = "";
        document.querySelectorAll(".stars span").forEach(star => {
            star.classList.remove("active");
        });
        selectedRating = 0;
    } catch (error) {
        console.error("Rating submission error:", error);
        alert("Failed to submit rating. Please try again.");
    }
}

// Add this function to show profile circle on all pages
function initializeProfileCircle() {
    const username = localStorage.getItem("username");
    if (username) {
        updateProfile(username);
    }
}

// Update the signOut function to show confirmation
function signOut() {
    if (confirm("Are you sure you want to log out?")) {
        localStorage.removeItem("username");
        // Show logout message on the current page
        showLogoutMessage();
        // Hide profile circle immediately
        document.getElementById("user-profile").style.display = "none";
        // Redirect to index after 1.5 seconds
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1500);
    }
}

// Function to show logout message on current page
function showLogoutMessage() {
    const messageDiv = document.createElement("div");
    messageDiv.style.position = "fixed";
    messageDiv.style.top = "20px";
    messageDiv.style.left = "50%";
    messageDiv.style.transform = "translateX(-50%)";
    messageDiv.style.backgroundColor = "#d4edda";
    messageDiv.style.color = "#155724";
    messageDiv.style.padding = "10px 20px";
    messageDiv.style.borderRadius = "5px";
    messageDiv.style.zIndex = "1000";
    messageDiv.style.boxShadow = "0 2px 10px rgba(0,0,0,0.1)";
    messageDiv.textContent = "Logged out successfully!";
    
    document.body.appendChild(messageDiv);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Call this on every page load
initializeProfileCircle();

// Initialize the application
document.addEventListener("DOMContentLoaded", init);

// Add these functions to your existing code
function openDashboard() {
    document.getElementById("dashboard-modal").style.display = "block";
    loadFavorites();
}

function closeDashboard() {
    document.getElementById("dashboard-modal").style.display = "none";
}

// Add this function to load favorites
async function loadFavorites() {
    try {
        const username = localStorage.getItem("username");
        if (!username) {
            throw new Error("User not logged in");
        }

        const response = await fetch(`http://localhost:3000/get-favorites?username=${encodeURIComponent(username)}`);
        
        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        const favorites = await response.json();
        displayFavorites(favorites);
    } catch (error) {
        console.error("Error loading favorites:", error);
        document.getElementById("favorites-container").innerHTML = `
            <p class="error">Error loading favorites: ${error.message}</p>
        `;
    }
}


// Function to display favorites
function displayFavorites(favorites) {
    const container = document.getElementById("favorites-container");
    
    if (!favorites || favorites.length === 0) {
        container.innerHTML = "<p>You haven't added any favorites yet.</p>";
        return;
    }

    container.innerHTML = favorites.map(movie => `
        <div class="favorite-item" data-id="${movie.movie_id}">
            <img src="${movie.poster_url}" alt="${movie.movie_name}" 
                 onerror="this.src='https://via.placeholder.com/150x225'">
            <div class="favorite-details">
                <h3>${movie.movie_name}</h3>
                <button class="remove-favorite" onclick="removeFavorite('${movie.movie_id}')">
                    Remove
                </button>
            </div>
        </div>
    `).join('');
}

async function removeFavorite(movieId) {
    try {
        const username = localStorage.getItem("username");
        if (!username) throw new Error("Not logged in");

        const response = await fetch('http://localhost:3000/remove-favorite', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, movie_id: movieId })
        });

        if (!response.ok) throw new Error("Failed to remove favorite");
        
        const result = await response.json();
        if (result.success) {
            document.querySelector(`.favorite-item[data-id="${movieId}"]`)?.remove();
            if (!document.querySelector('.favorite-item')) {
                document.getElementById("favorites-container").innerHTML = 
                    "<p>You haven't added any favorites yet.</p>";
            }
        }
    } catch (error) {
        console.error("Error removing favorite:", error);
        alert("Failed to remove favorite: " + error.message);
    }
}


// Add this to your DOMContentLoaded event
document.addEventListener("DOMContentLoaded", () => {
    // ... existing code ...

    // Add dashboard click handler
    document.getElementById("dashboard-link")?.addEventListener("click", (e) => {
        e.preventDefault();
        openDashboard();
    });

    // Close modal when clicking outside
    window.addEventListener("click", (e) => {
        if (e.target === document.getElementById("dashboard-modal")) {
            closeDashboard();
        }
    });
});