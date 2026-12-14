async function loadMovieDetails() {
    const movieId = window.location.pathname.split("/").pop();

    try {
        const response = await fetch(`/movies/${movieId}`);

        if (!response.ok) {
            throw new Error("Movie not found");
        }

        const movie = await response.json();

        const details = document.getElementById("movieDetails");
        details.innerHTML = "";

        // Movie title
        const title = document.createElement("h2");
        title.textContent = movie.title;

        // Release year
        const yearMatch = movie.title.match(/\((\d{4})\)$/);
        const year = document.createElement("p");
        year.textContent = "Release Year: " +
            (yearMatch ? yearMatch[1] : "Unknown");

        // Genres (stored as an array)
        const genres = document.createElement("p");
        genres.textContent = "Genres: " +
            (Array.isArray(movie.genres)
                ? movie.genres.join(", ")
                : "Not available");

        details.append(title, year, genres);

        // IMDb and TMDb links
        const links = document.getElementById("externalLinks");
        links.innerHTML = "";

        const imdbId = movie.Links?.[0]?.imdbId;
        const tmdbId = movie.Links?.[0]?.tmdbId;

        if (imdbId) {
            const imdbButton = document.createElement("a");
            imdbButton.href =
                `https://www.imdb.com/title/tt${String(imdbId).padStart(7, "0")}/`;
            imdbButton.textContent = "View on IMDb";
            imdbButton.target = "_blank";
            imdbButton.rel = "noopener noreferrer";
            imdbButton.className = "external-button";
            links.appendChild(imdbButton);
        }

        if (tmdbId) {
            const tmdbButton = document.createElement("a");
            tmdbButton.href =
                `https://www.themoviedb.org/movie/${tmdbId}`;
            tmdbButton.textContent = "View on TMDb";
            tmdbButton.target = "_blank";
            tmdbButton.rel = "noopener noreferrer";
            tmdbButton.className = "external-button";
            links.appendChild(tmdbButton);
        }

        // Load movie reviews
        await loadMovieReviews(movieId);

    } catch (error) {
        document.getElementById("movieDetails").textContent =
            "Unable to load movie details.";

        console.error("Movie details error:", error);
    }
}


// LOAD MOVIE REVIEWS
async function loadMovieReviews(movieId) {
    try {
        const response = await fetch(`/reviews/movie/${movieId}`);

        if (!response.ok) {
            throw new Error("Unable to load reviews");
        }

        const reviews = await response.json();

        window.movieReviewsData = reviews;

        const container = document.getElementById("movieReviews");
        container.innerHTML = "";

        if (reviews.length === 0) {
            container.textContent = "No reviews available.";
            return;
        }

        // Retrieve usernames in parallel
        await Promise.all(reviews.map(async review => {
            review.displayName = `User ${review.userId}`;

            try {
                const userResponse = await fetch(`/users/${review.userId}`);

                if (userResponse.ok) {
                    const user = await userResponse.json();
                    review.displayName =
                        user.displayName || review.displayName;
                }
            } catch (error) {
                console.error("Unable to load user:", error);
            }
        }));

        displayMovieReviews(reviews);

    } catch (error) {
        document.getElementById("movieReviews").textContent =
            "Unable to load reviews.";

        console.error("Review loading error:", error);
    }
}


// DISPLAY MOVIE REVIEWS
function displayMovieReviews(reviews) {
    const container = document.getElementById("movieReviews");
    container.innerHTML = "";

    const allReviews = window.movieReviewsData || [];

    if (allReviews.length === 0) {
        container.textContent = "No reviews available.";
        return;
    }

    // Calculate average using ALL reviews, not just filtered reviews
    const total = allReviews.reduce(
        (sum, review) => sum + Number(review.rating || 0),
        0
    );

    const average = total / allReviews.length;

    const summary = document.createElement("h3");
    summary.textContent =
        `Average Rating: ${average.toFixed(2)} / 5 (${allReviews.length} reviews)`;

    container.appendChild(summary);

    if (reviews.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No reviews found.";
        container.appendChild(message);
        return;
    }

    reviews.forEach(review => {
        const card = document.createElement("div");
        card.className = "review-card";
        card.style.cursor = "pointer";

        const name = document.createElement("h3");
        name.textContent = review.displayName || `User ${review.userId}`;

        const rating = document.createElement("p");
        rating.textContent = `Rating: ${review.rating} / 5`;

        const reviewId = document.createElement("p");
        reviewId.textContent = `Review ID: ${review.reviewId}`;

        card.append(name, rating, reviewId);

        card.addEventListener("click", () => {
            window.location.href = `/pages/user/${review.userId}`;
        });

        container.appendChild(card);
    });
}


// SEARCH REVIEWS BY USERNAME OR USER ID
function filterMovieReviews() {
    const search = document
        .getElementById("userReviewSearch")
        .value.toLowerCase()
        .trim();

    const filteredReviews = (window.movieReviewsData || []).filter(review => {
        const username =
            review.displayName || `User ${review.userId}`;

        return username.toLowerCase().includes(search) ||
            String(review.userId).includes(search);
    });

    displayMovieReviews(filteredReviews);
}


// LOAD MOVIE PAGE
loadMovieDetails();