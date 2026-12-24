const API_URL = "/api/movies";

const form = document.getElementById("movieForm");
const list = document.getElementById("moviesList");
const message = document.getElementById("message");
const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");
const field = id => document.getElementById(id);

let editingId = null;

async function loadMovies() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        message.textContent = "Could not load movies";
        return;
    }
    const movies = await response.json();

    list.replaceChildren();
    if (movies.length === 0) {
        list.textContent = "No movies yet.";
        return;
    }
    movies.forEach(movie => list.appendChild(createCard(movie)));
}

function createCard(movie) {
    const card = document.createElement("div");
    card.className = "book-card";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const details = document.createElement("p");
    details.textContent = [movie.director, movie.year, movie.genre,
        movie.watched ? "Watched" : "Not watched"].filter(Boolean).join(", ");

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.className = "edit-button";
    editButton.addEventListener("click", () => startEdit(movie));

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-button";
    deleteButton.addEventListener("click", () => deleteMovie(movie.id));

    card.append(title, details, editButton, deleteButton);
    return card;
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    const movie = {
        title: field("title").value.trim(),
        director: field("director").value.trim() || null,
        year: field("year").value ? Number(field("year").value) : null,
        genre: field("genre").value.trim() || null,
        watched: field("watched").checked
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
loadMovies();
