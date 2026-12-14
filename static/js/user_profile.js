async function loadUserProfile() {
    const userId = window.location.pathname.split("/").pop();

    try {
        const response = await fetch(`/users/profile/${userId}`);

        if (!response.ok) {
            throw new Error(`User API error: ${response.status}`);
        }

        const data = await response.json();
        const user = data.user;

        // USER INFORMATION
        const userInfo = document.getElementById("userInfo");
        userInfo.replaceChildren();

        const name = document.createElement("h2");
        name.textContent = user.displayName || "Unknown User";

        const country = document.createElement("p");
        country.textContent = `Country: ${user.country || "Not available"}`;

        const email = document.createElement("p");
        email.textContent = `Email: ${user.email || "Not available"}`;

        const total = document.createElement("p");
        total.textContent = `Total reviews: ${data.totalReviews}`;

        const average = document.createElement("p");
        average.textContent = `Average rating: ${data.averageRating} / 5`;

        userInfo.append(name, country, email, total, average);

        // USER REVIEWS
        const reviewsContainer = document.getElementById("userReviews");
        reviewsContainer.replaceChildren();

        window.userReviewsData = data.reviews || [];

        if (window.userReviewsData.length === 0) {
            reviewsContainer.textContent =
                "This user has not reviewed any movies yet.";
            return;
        }

        displayUserReviews(window.userReviewsData);

        // Create genre chart
        createGenreChart(window.userReviewsData);

    } catch (error) {
        document.getElementById("userInfo").textContent =
            "Unable to load user profile.";

        console.error("Profile loading error:", error);
    }
}


// DISPLAY USER REVIEWS
function displayUserReviews(reviews) {
    const container = document.getElementById("userReviews");
    container.replaceChildren();

    if (reviews.length === 0) {
        container.textContent = "No reviews found.";
        return;
    }

    reviews.forEach(review => {
        const card = document.createElement("div");
        card.className = "review-card";

        // Make card accessible and clickable
        card.tabIndex = 0;
        card.setAttribute("role", "link");
        card.setAttribute(
            "aria-label",
            `View ${review.movieTitle || "movie"} details`
        );

        const openMovie = () => {
            window.location.href = `/pages/movie/${review.movieId}`;
        };

        card.addEventListener("click", openMovie);

        card.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openMovie();
            }
        });

        const movieTitle = document.createElement("h3");
        movieTitle.textContent =
            review.movieTitle || `Movie ${review.movieId}`;

        const rating = document.createElement("p");
        rating.textContent = `Rating: ${review.rating} / 5`;

        const reviewId = document.createElement("p");
        reviewId.textContent = `Review ID: ${review.reviewId}`;

        const date = document.createElement("p");
        date.textContent = review.timestamp
            ? `Date: ${new Date(
                review.timestamp * 1000
              ).toLocaleDateString()}`
            : "Date: Not available";

        card.append(movieTitle, rating, reviewId, date);
        container.appendChild(card);
    });
}


// SEARCH USER REVIEWS BY MOVIE TITLE
function filterUserReviews() {
    const search = document
        .getElementById("movieReviewSearch")
        .value.toLowerCase()
        .trim();

    const filteredReviews = (window.userReviewsData || []).filter(review =>
        (review.movieTitle || "").toLowerCase().includes(search)
    );

    displayUserReviews(filteredReviews);
}


// NORMALISE GENRES TO SUPPORT ARRAYS
function getGenreArray(genres) {
    if (Array.isArray(genres)) {
        return genres;
    }

    if (typeof genres === "string") {
        return genres.split("|");
    }

    return [];
}


// CREATE GENRE DOUGHNUT CHART
function createGenreChart(reviews) {
    const genreCounts = {};

    reviews.forEach(review => {
        const genres = getGenreArray(review.genres);

        genres.forEach(genre => {
            genre = genre.trim();

            if (genre) {
                genreCounts[genre] =
                    (genreCounts[genre] || 0) + 1;
            }
        });
    });

    const labels = Object.keys(genreCounts);
    const values = Object.values(genreCounts);

    const ctx = document.getElementById("genreChart");

    if (!ctx) return;

    if (labels.length === 0) {
        ctx.parentElement.textContent =
            "No genre data available.";
        return;
    }

    new Chart(ctx, {
        type: "doughnut",

        data: {
            labels: labels,
            datasets: [{
                label: "Movies reviewed",
                data: values,
                borderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "right"
                },

                title: {
                    display: true,
                    text: "Movies reviewed by genre"
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.raw} reviews`;
                        }
                    }
                }
            }
        }
    });
}


// LOAD USER PROFILE
loadUserProfile();