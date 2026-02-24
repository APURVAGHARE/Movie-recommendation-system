document.addEventListener("DOMContentLoaded", () => {
    const ottContainer = document.getElementById("ott-container");
        const languageContainer = document.getElementById("language-container");
    
        // Function to handle Movies/Web Series choice
        window.chooseType = (type) => {
            localStorage.setItem("selected_type", type);
            document.getElementById("selection-container").style.display = "none";
            ottContainer.style.display = "block";
        };
    
        // Function to handle OTT platform selection
        window.selectOTT = (platform) => {
            localStorage.setItem("preferred_ott", platform);
            ottContainer.style.display = "none";
            languageContainer.style.display = "block";
        };
    
        // Function to handle language selection
        window.selectLanguage = (language) => {
            localStorage.setItem("preferred_language", language);
            fetchRecommendations();
        };
    
        // Function to fetch recommendations from the backend
        function fetchRecommendations() {
            const selectedType = localStorage.getItem("selected_type");
            const selectedOTT = localStorage.getItem("preferred_ott");
            const selectedLanguage = localStorage.getItem("preferred_language");
    
            // Fetch recommendations from the backend
            fetch(`http://localhost:3000/get-recommendations?type=${selectedType}&ott=${selectedOTT}&language=${selectedLanguage}&genre=thriller`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Network response was not ok");
                    }
                    return response.json();
                })
                .then(data => {
                    displayRecommendations(data);
                })
                .catch(error => {
                    console.error("Error fetching recommendations:", error);
                    alert("Failed to fetch recommendations. Please try again later.");
                });
        }
    
        function displayRecommendations(recommendations) {
            const recommendationsWindow = window.open("", "Recommendations", "width=800,height=600");
            const username = localStorage.getItem("username");
        
            recommendationsWindow.document.write(`
                <html>
                    <head>
                        <title>Your  Thriller Recommendations</title>
                        <link rel="stylesheet" href="styles.css">
                        <style>
                            body {
                                font-family: Arial, sans-serif;
                                padding: 20px;
                            }
                            .movie-item {
                                display: flex;
                                align-items: flex-start;
                                margin-bottom: 20px;
                                padding: 15px;
                                border: 1px solid #ddd;
                                border-radius: 8px;
                            }
                            .movie-item img {
                                width: 120px;
                                height: 180px;
                                object-fit: cover;
                                margin-right: 20px;
                            }
                            .movie-details {
                                flex-grow: 1;
                            }
                            .favorite-btn {
                                background: #ff6b6b;
                                color: white;
                                border: none;
                                padding: 8px 16px;
                                border-radius: 4px;
                                cursor: pointer;
                                align-self: center;
                                transition: all 0.3s;
                            }
                            .favorite-btn:hover {
                                background: #ff5252;
                                transform: translateY(-2px);
                            }
                            .favorite-btn.favorited {
                                background: #4CAF50;
                            }
                            .age-rating {
                                display: inline-block;
                                padding: 2px 6px;
                                background:rgb(17, 17, 17);
                                border-radius: 4px;
                                font-size: 0.8em;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <h2>Your Thriller Recommendations</h2>
                            <div class="recommendations-list">
                                ${recommendations.map(movie => `
                                    <div class="movie-item">
                                        <img src="${movie.poster_url}" alt="${movie.movie_name}">
                                        <div class="movie-details">
                                            <h3>${movie.movie_name}</h3>
                                            <p>${movie.description}</p>
                                            <span class="age-rating">${movie.age_rating}</span>
                                        </div>
                                        <button class="favorite-btn" 
                                            onclick="addToFavorites('${username}', 
                                                '${movie.movie_name.replace(/'/g, "\\'")}', 
                                                '${movie.poster_url.replace(/'/g, "\\'")}',
                                                this)">
                                            ♡ Add to Favorites
                                        </button>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <script>
                            function addToFavorites(username, movieName, posterUrl, button) {
                                fetch('http://localhost:3000/add-favorite', {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json'
                                    },
                                    body: JSON.stringify({
                                        username: username,
                                        movie_name: movieName,
                                        poster_url: posterUrl
                                    })
                                })
                                .then(response => response.json())
                                .then(data => {
                                    if (data.success) {
                                        button.textContent = '✓ Added to Favorites!';
                                        button.classList.add('favorited');
                                        button.disabled = true;
                                    } else {
                                        alert('Error: ' + data.message);
                                    }
                                })
                                .catch(error => {
                                    console.error('Error:', error);
                                    alert('Failed to add to favorites');
                                });
                            }
                        </script>
                    </body>
                </html>
            `);
            recommendationsWindow.document.close();
        }
    });