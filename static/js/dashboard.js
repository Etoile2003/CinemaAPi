let ratingChart;
let activityChart;
let genreChart;
let userChart;

async function fetchData(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Request failed: ${url}`);
    }

    return response.json();
}



async function loadRatingChart() {
    try {
        const data = await fetchData("/reviews/rating-distribution");

        const minimumRating = Number(
            document.getElementById("ratingFilter").value
        );

        const filteredData = data.filter(
            item => Number(item.rating) >= minimumRating
        );

        if (ratingChart) {
            ratingChart.destroy();
        }

        ratingChart = new Chart(
            document.getElementById("ratingChart"),
            {
                type: "bar",
                data: {
                    labels: filteredData.map(item => item.rating),
                    datasets: [{
                        label: "Number of reviews",
                        data: filteredData.map(item => item.count),
                        backgroundColor: "#6687c5",
                        borderRadius: 5
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { precision: 0 }
                        },
                        x: {
                            title: {
                                display: true,
                                text: "Rating"
                            }
                        }
                    }
                }
            }
        );

    } catch (error) {
        console.error("Rating chart error:", error);
    }
}



async function loadActivityChart() {
    try {
        const data = await fetchData("/reviews/review-activity");

        const startMonth = document.getElementById("startMonth").value;
        const endMonth = document.getElementById("endMonth").value;

        const filteredData = data.filter(item => {
            const month = `${item.year}-${String(item.month).padStart(2, "0")}`;

            if (startMonth && month < startMonth) return false;
            if (endMonth && month > endMonth) return false;

            return true;
        });

        const labels = filteredData.map(item => {
            const date = new Date(item.year, item.month - 1);

            return date.toLocaleDateString("en-GB", {
                month: "short",
                year: "numeric"
            });
        });

        if (activityChart) {
            activityChart.destroy();
        }

        activityChart = new Chart(
            document.getElementById("activityChart"),
            {
                type: "line",
                data: {
                    labels: labels,
                    datasets: [{
                        label: "Reviews",
                        data: filteredData.map(item => item.count),
                        borderColor: "#6687c5",
                        backgroundColor: "rgba(102, 135, 197, 0.12)",
                        fill: true,
                        tension: 0.3,
                        pointRadius: 3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { precision: 0 }
                        }
                    }
                }
            }
        );

    } catch (error) {
        console.error("Activity chart error:", error);
    }
}



async function loadGenreChart() {
    try {
        const data = await fetchData("/reviews/genre-distribution");

        const limit = parseInt(
            document.getElementById("genreLimit").value
        );

        let chartData = data;

        // Apply genre filter
        if (limit > 0) {
            chartData = data.slice(0, limit);
        }

        const canvas = document.getElementById("genreChart");

        if (genreChart) {
            genreChart.destroy();
        }

        genreChart = new Chart(canvas, {
            type: "doughnut",
            data: {
                labels: chartData.map(item => item.genre),
                datasets: [{
                    label: "Number of Reviews",
                    data: chartData.map(item => item.count)
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: "right"
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.label + ": " +
                                    context.raw + " reviews";
                            }
                        }
                    }
                }
            }
        });

    } catch (error) {
        console.error("Genre chart error:", error);
    }
}



async function loadUserChart() {
    try {
        const limit = Number(
            document.getElementById("userLimit").value
        );

        const data = await fetchData(
            `/users/activity?limit=${limit}`
        );

        if (userChart) {
            userChart.destroy();
        }

        userChart = new Chart(
            document.getElementById("userChart"),
            {
                type: "bar",
                data: {
                    labels: data.map(item => item.displayName),
                    datasets: [{
                        label: "Number of reviews",
                        data: data.map(item => item.totalReviews),
                        backgroundColor: "#83a7a1",
                        borderRadius: 5
                    }]
                },
                options: {
                    indexAxis: "y",
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                afterLabel: function(context) {
                                    const user = data[context.dataIndex];

                                    return `Average rating: ${user.averageRating}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            ticks: { precision: 0 }
                        }
                    }
                }
            }
        );

    } catch (error) {
        console.error("User activity chart error:", error);
    }
}

// -----------------------------
// Top-rated movies table
// -----------------------------

async function loadTopRatedMovies() {
    const table = document.getElementById("topMovies");

    try {
        const movies = await fetchData("/reviews/top-rated?limit=10");

        table.innerHTML = "";

        if (movies.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="4">No movies found.</td>
                </tr>
            `;
            return;
        }

        movies.forEach(movie => {
            const row = document.createElement("tr");

            const title = document.createElement("td");
            const link = document.createElement("a");

            link.href = `/pages/movie/${movie.movieId}`;
            link.textContent = movie.title;
            title.appendChild(link);

            const genres = document.createElement("td");
            genres.textContent = Array.isArray(movie.genres)
                ? movie.genres.join(", ")
                : "Not available";

            const rating = document.createElement("td");
            rating.textContent = movie.averageRating;

            const reviews = document.createElement("td");
            reviews.textContent = movie.totalReviews;

            row.append(title, genres, rating, reviews);
            table.appendChild(row);
        });

    } catch (error) {
        console.error("Top-rated movies error:", error);
        table.innerHTML = `
            <tr>
                <td colspan="4">Could not load movies.</td>
            </tr>
        `;
    }
}

// -----------------------------
// Movie search
// -----------------------------

async function searchMovies() {
    const name = document.getElementById("movieSearch").value.trim();
    const genre = document.getElementById("genreFilter").value;
    const results = document.getElementById("searchResults");

    try {
        const movies = await fetchData(
            `/movies/search?name=${encodeURIComponent(name)}`
        );

        const filteredMovies = movies.filter(movie => {
            if (!genre) return true;

            return Array.isArray(movie.genres) &&
                movie.genres.includes(genre);
        });

        results.innerHTML = "";

        if (filteredMovies.length === 0) {
            results.innerHTML = `
                <tr>
                    <td colspan="3">No movies found.</td>
                </tr>
            `;
            return;
        }

        filteredMovies.forEach(movie => {
            const row = document.createElement("tr");

            const title = document.createElement("td");
            const link = document.createElement("a");

            link.href = `/pages/movie/${movie.movieId}`;
            link.textContent = movie.title;
            title.appendChild(link);

            const genres = document.createElement("td");
            genres.textContent = Array.isArray(movie.genres)
                ? movie.genres.join(", ")
                : "Not available";

            const id = document.createElement("td");
            id.textContent = movie.movieId;

            row.append(title, genres, id);
            results.appendChild(row);
        });

    } catch (error) {
        console.error("Movie search error:", error);
        results.innerHTML = `
            <tr>
                <td colspan="3">Could not search movies.</td>
            </tr>
        `;
    }
}



document.addEventListener("DOMContentLoaded", () => {
    loadRatingChart();
    loadActivityChart();
    loadGenreChart();
    loadUserChart();
    loadTopRatedMovies();

    document.getElementById("ratingFilter")
        .addEventListener("change", loadRatingChart);

    document.getElementById("genreLimit")
        .addEventListener("change", loadGenreChart);

    document.getElementById("userLimit")
        .addEventListener("change", loadUserChart);

    document.getElementById("startMonth")
        .addEventListener("change", loadActivityChart);

    document.getElementById("endMonth")
        .addEventListener("change", loadActivityChart);

    document.getElementById("movieSearch")
        .addEventListener("keydown", event => {
            if (event.key === "Enter") searchMovies();
        });

    document.getElementById("genreFilter")
        .addEventListener("change", searchMovies);
});