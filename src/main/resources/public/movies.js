const API_URL = "/api/movies";

const form = document.getElementById("movieForm");
const list = document.getElementById("moviesList");
const message = document.getElementById("message");
const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");
const field = id => document.getElementById(id);

let editingId = null;
let allMovies = [];

async function loadMovies() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        message.textContent = "Could not load movies";
        return;
    }
    allMovies = await response.json();
    showMovies();
}

function showMovies() {
    const text = field("search").value.trim().toLowerCase();
    const filter = field("filter").value;
    const sort = field("sort").value;
    const movies = allMovies
        .filter(movie => movie.title.toLowerCase().includes(text))
        .filter(movie => filter === "all" || movie.watched === (filter === "watched"))
        .sort((a, b) => sort === "default" ? a.id - b.id : (b[sort] || 0) - (a[sort] || 0));

    showStats();

    list.replaceChildren();
    if (movies.length === 0) {
        list.textContent = "No movies found.";
        return;
    }
    movies.forEach(movie => list.appendChild(createCard(movie)));
}

function showStats() {
    const watched = allMovies.filter(movie => movie.watched).length;
    const rated = allMovies.filter(movie => movie.rating);
    const average = rated.length
        ? (rated.reduce((sum, movie) => sum + movie.rating, 0) / rated.length).toFixed(1)
        : "-";
    field("stats").textContent =
        `Total: ${allMovies.length} | Watched: ${watched} | Average rating: ${average}`;
}

function createCard(movie) {
    const card = document.createElement("div");
    card.className = "book-card";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const details = document.createElement("p");
    details.textContent = [movie.director, movie.year, movie.genre,
        movie.watched ? "Watched" : "Not watched",
        movie.rating ? `${movie.rating}/10` : null].filter(Boolean).join(", ");

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.className = "edit-button";
    editButton.addEventListener("click", () => startEdit(movie));

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-button";
    deleteButton.addEventListener("click", () => deleteMovie(movie.id));

    const info = document.createElement("div");
    info.append(title, details);

    const actions = document.createElement("div");
    actions.className = "book-actions";
    actions.append(editButton, deleteButton);

    card.append(info, actions);
    return card;
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    const movie = {
        title: field("title").value.trim(),
        director: field("director").value.trim() || null,
        year: field("year").value ? Number(field("year").value) : null,
        genre: field("genre").value.trim() || null,
        watched: field("watched").checked,
        rating: field("rating").value ? Number(field("rating").value) : null
    };

    const response = await fetch(editingId === null ? API_URL : `${API_URL}/${editingId}`, {
        method: editingId === null ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(movie)
    });

    if (!response.ok) {
        message.textContent = "Could not save the movie. Check the entered data.";
        return;
    }

    message.textContent = "Movie saved.";
    resetForm();
    await loadMovies();
});

function startEdit(movie) {
    editingId = movie.id;
    field("title").value = movie.title;
    field("director").value = movie.director || "";
    field("year").value = movie.year || "";
    field("genre").value = movie.genre || "";
    field("watched").checked = movie.watched;
    field("rating").value = movie.rating || "";
    formTitle.textContent = "Edit Movie";
    submitButton.textContent = "Update Movie";
    cancelButton.hidden = false;
}

function resetForm() {
    form.reset();
    editingId = null;
    formTitle.textContent = "Add a New Movie";
    submitButton.textContent = "Add Movie";
    cancelButton.hidden = true;
}

async function deleteMovie(id) {
    if (!confirm("Delete this movie?")) {
        return;
    }
    const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    message.textContent = response.ok ? "Movie deleted." : "Could not delete the movie.";
    await loadMovies();
}

cancelButton.addEventListener("click", resetForm);
field("search").addEventListener("input", showMovies);
field("filter").addEventListener("change", showMovies);
field("sort").addEventListener("change", showMovies);
loadMovies();