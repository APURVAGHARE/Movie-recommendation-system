document.addEventListener("DOMContentLoaded", () => {
    const ottContainer = document.getElementById("ott-container");
    const languageContainer = document.getElementById("language-container");

    window.chooseType = (type) => {
        localStorage.setItem("selected_type", type);
        document.getElementById("selection-container").style.display = "none";
        ottContainer.style.display = "block";
    };

    window.selectOTT = (platform) => {
        localStorage.setItem("preferred_ott", platform);
        ottContainer.style.display = "none";
        languageContainer.style.display = "block";
    };

    window.selectLanguage = (language) => {
        localStorage.setItem("preferred_language", language);
        fetchRecommendations();
    };

    function fetchRecommendations() {
        const type = localStorage.getItem("selected_type");
        const ott = localStorage.getItem("preferred_ott");
        const language = localStorage.getItem("preferred_language");

        fetch(`http://localhost:3000/get-recommendations?type=${type}&ott=${ott}&language=${language}&genre=crime`)
            .then(res => {
                if (!res.ok) throw new Error("Fetch error");
                return res.json();
            })
            .then(data => displayRecommendations(data))
            .catch(err => {
                console.error("Error:", err);
                alert("Unable to load recommendations.");
            });
    }

    function displayRecommendations(recommendations) {
        const win = window.open("", "Recommendations", "width=800,height=600");
        const username = localStorage.getItem("username");

        win.document.write(`
            <html>
            <head>
                <title>Your Crime Recommendations</title>
                <link rel="stylesheet" href="styles.css">
                <style>
                    body { font-family: Arial; padding: 20px; }
                    .movie-item {
                        display: flex;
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
                    .movie-details { flex-grow: 1; }
                    .favorite-btn {
                        background: #ff6b6b;
                        color: white;
                        border: none;
                        padding: 8px 16px;
                        border-radius: 4px;
                        cursor: pointer;
                        transition: 0.3s;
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
                        background: #111;
                        border-radius: 4px;
                        font-size: 0.8em;
                        color: #fff;
                    }
                </style>
            </head>
            <body>
                <h2>Your Crime Recommendations</h2>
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
                                    '${movie.poster_url.replace(/'/g, "\\'")}', this)">
                                ♡ Add to Favorites
                            </button>
                        </div>
                    `).join('')}
                </div>

                <script>
                    function addToFavorites(username, movieName, posterUrl, button) {
                        fetch('http://localhost:3000/add-favorite', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ username, movie_name: movieName, poster_url: posterUrl })
                        })
                        .then(res => res.json())
                        .then(data => {
                            if (data.success) {
                                button.textContent = '✓ Added to Favorites!';
                                button.classList.add('favorited');
                                button.disabled = true;
                            } else {
                                alert('Error: ' + data.message);
                            }
                        })
                        .catch(err => {
                            console.error('Add Favorite Error:', err);
                            alert('Could not add to favorites.');
                        });
                    }
                </script>
            </body>
            </html>
        `);
        win.document.close();
    }
});
