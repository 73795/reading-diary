const API_URL = "/books";

const booksList = document.getElementById("booksList");
const bookForm = document.getElementById("bookForm");
const authorForm = document.getElementById("authorForm");
const firstNameInput = document.getElementById("firstName");
const lastNameInput = document.getElementById("lastName");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("message");

const titleInput = document.getElementById("title");
const isbnInput = document.getElementById("isbn");
const yearInput = document.getElementById("publicationYear");
const authorSelect = document.getElementById("authorId");
const categorySelect = document.getElementById("categoryId");
const statusSelect = document.getElementById("status");
const ratingInput = document.getElementById("rating");

const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");

let editingBookId = null;
let editingBook = null;
let authorsData = [];
let categoriesData = [];

// Loads authors from the API
async function loadAuthors() {
    const response = await fetch("/authors");
    authorsData = await response.json();

    authorSelect.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Choose an author";
    authorSelect.appendChild(defaultOption);

    authorsData.forEach(author => {
        const option = document.createElement("option");
        option.value = author.id;
        option.textContent = author.firstName + " " + author.lastName;

        authorSelect.appendChild(option);
    });
}

// Adds a new author
authorForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const author = {
        firstName: firstNameInput.value.trim(),
        lastName: lastNameInput.value.trim()
    };

    try {
        const response = await fetch("/authors", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(author)
        });
        if (!response.ok) {
            throw new Error("Could not add the author.");
        }
        const savedAuthor = await response.json();

        authorForm.reset();

        await loadAuthors();
        authorSelect.value = savedAuthor.id;

        showMessage("Author added successfully!");

    } catch (error) {
        showMessage(error.message, true);
    }
});

// Loads categories from the API
async function loadCategories() {
    const response = await fetch("/categories");
    categoriesData = await response.json();

    categorySelect.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Choose a category";
    categorySelect.appendChild(defaultOption);

    categoriesData.forEach(category => {
        const option = document.createElement("option");
        option.value = category.id;
        option.textContent = category.name;

        categorySelect.appendChild(option);
    });
}

// Message to user
function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "#c0392b" : "#26834a";
}


// Loads all books from API
async function loadBooks(url = API_URL) {
    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Could not load books");
        }

        const books = await response.json();

        displayBooks(books);
    } catch (error) {
        showMessage(error.message, true);
    }
}

// Shows books on the page
function displayBooks(books) {
    booksList.replaceChildren();

    if (books.length === 0) {
        booksList.textContent = "No books found.";
        return;
    }

    books.forEach(book => {
        const card = document.createElement("div");
        card.className = "book-card";

        const bookTitle = document.createElement("h3");
        bookTitle.textContent = book.title;

        const isbn = document.createElement("p");
        isbn.textContent = "ISBN: " + (book.isbn || "Not specified");

        const year = document.createElement("p");
        year.textContent = "Year: " +
            (book.publicationYear ?? "Not specified");

        const author = document.createElement("p");
        const bookAuthor = authorsData.find(a => a.id === book.authorId);

        author.textContent = "Author: " +
            (bookAuthor
                ? bookAuthor.firstName + " " + bookAuthor.lastName
                : "Unknown");

        const category = document.createElement("p");
        const bookCategory = categoriesData.find(c => c.id === book.categoryId);

        category.textContent = "Category: " +
            (bookCategory ? bookCategory.name : "Unknown");

        const status = document.createElement("p");
        status.textContent = "Status: " + book.status.replace("_", " ").toLowerCase();

        const rating = document.createElement("p");
        rating.textContent = "Rating: " + (book.rating ?? "Not rated");
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";
        editButton.addEventListener("click", () => editBook(book));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", () => deleteBook(book.id));

        card.append(
            bookTitle,
            isbn,
            year,
            author,
            category,
            status,
            rating,
            editButton,
            deleteButton
        );

        booksList.appendChild(card);
    });
}


// Adds or updates a book
bookForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const book = {
        ...editingBook,
        title: titleInput.value.trim(),
        isbn: isbnInput.value.trim() || null,
        publicationYear: yearInput.value
            ? Number(yearInput.value)
            : null,
        authorId: Number(authorSelect.value),
        categoryId: Number(categorySelect.value),
        status: statusSelect.value,
        rating: ratingInput.value ? Number(ratingInput.value) : null
    };

    const isEditing = editingBookId !== null;

    const url = isEditing
        ? `${API_URL}/${editingBookId}`
        : API_URL;

    const method = isEditing ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(book)
        });

        if (!response.ok) {
            throw new Error("Could not save the book. Check the entered data.");
        }

        showMessage(isEditing
            ? "Book updated successfully!"
            : "Book added successfully!"
        );

        resetForm();
        await loadBooks();

    } catch (error) {
        showMessage(error.message, true);
    }
});


// Fills form with existing book information
function editBook(book) {
    editingBookId = book.id;
    editingBook = book;

    titleInput.value = book.title;
    isbnInput.value = book.isbn || "";
    yearInput.value = book.publicationYear || "";
    authorSelect.value = book.authorId;
    categorySelect.value = book.categoryId;
    statusSelect.value = book.status;
    ratingInput.value = book.rating || "";

    formTitle.textContent = "Edit Book";
    submitButton.textContent = "Update Book";
    cancelButton.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Deletes a book
async function deleteBook(id) {
    const confirmed = confirm("Are you sure you want to delete this book?");

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Could not delete the book.");
        }

        showMessage("Book deleted successfully!");
        await loadBooks();

    } catch (error) {
        showMessage(error.message, true);
    }
}


// Resets the form
function resetForm() {
    bookForm.reset();

    editingBookId = null;
    editingBook = null;

    formTitle.textContent = "Add a New Book";
    submitButton.textContent = "Add Book";
    cancelButton.hidden = true;
}


// Cancel editing
cancelButton.addEventListener("click", resetForm);


// Searches books by title
document.getElementById("searchButton").addEventListener("click", function() {
    const title = searchInput.value.trim();

    if (!title) {
        loadBooks();
        return;
    }

    const url = `${API_URL}/filter?title=${encodeURIComponent(title)}`;

    loadBooks(url);
});


// Shows all books
document.getElementById("showAllButton").addEventListener("click", function() {
    searchInput.value = "";
    loadBooks();
});


// Loads data when the page opens
async function initializePage() {
    await loadAuthors();
    await loadCategories();
    await loadBooks();
}

initializePage();
