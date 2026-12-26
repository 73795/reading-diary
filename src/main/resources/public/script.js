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

const totalPagesInput = document.getElementById("totalPages");
const currentPageInput = document.getElementById("currentPage");
const shelfForm = document.getElementById("shelfForm");
const shelfNameInput = document.getElementById("shelfName");
const shelfSelect = document.getElementById("shelfId");
const shelvesList = document.getElementById("shelvesList");
const shelfStats = document.getElementById("shelfStats");
const statusFilter = document.getElementById("statusFilter");
const shelfFilter = document.getElementById("shelfFilter");

const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");

let editingBookId = null;
let editingBook = null;
let authorsData = [];
let categoriesData = [];
let shelvesData = [];
let booksData = [];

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

// Loads shelves and fills the list and both drop-downs
async function loadShelves() {
    const response = await fetch("/shelves");
    shelvesData = await response.json();

    const selectedShelf = shelfSelect.value;
    const selectedFilter = shelfFilter.value;

    shelfSelect.replaceChildren(new Option("No shelf", ""));
    shelfFilter.replaceChildren(new Option("All shelves", ""));
    shelvesList.replaceChildren();

    shelvesData.forEach(shelf => {
        shelfSelect.appendChild(new Option(shelf.name, shelf.id));
        shelfFilter.appendChild(new Option(shelf.name, shelf.id));

        const item = document.createElement("li");
        item.textContent = shelf.name;

        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.className = "remove-shelf";
        removeButton.addEventListener("click", () => deleteShelf(shelf.id));

        item.appendChild(removeButton);
        shelvesList.appendChild(item);
    });

    // keep the previous choice if that shelf still exists
    const exists = id => shelvesData.some(s => String(s.id) === id);
    shelfSelect.value = exists(selectedShelf) ? selectedShelf : "";
    shelfFilter.value = exists(selectedFilter) ? selectedFilter : "";
}

// Adds a new shelf
shelfForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    try {
        const response = await fetch("/shelves", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name: shelfNameInput.value.trim() })
        });

        if (response.status === 409) {
            throw new Error("A shelf with this name already exists.");
        }
        if (!response.ok) {
            throw new Error("Could not add the shelf.");
        }

        shelfForm.reset();
        await loadShelves();
        await loadStats();
        showMessage("Shelf added successfully!");

    } catch (error) {
        showMessage(error.message, true);
    }
});

// Deletes a shelf, its books stay in the diary
async function deleteShelf(id) {
    if (!confirm("Remove this shelf? The books will not be deleted.")) {
        return;
    }

    const response = await fetch(`/shelves/${id}`, { method: "DELETE" });

    if (!response.ok) {
        showMessage("Could not remove the shelf.", true);
        return;
    }

    await loadShelves();
    await loadBooks();
    showMessage("Shelf removed.");
}

// Loads statistics for every shelf (calculated by SQL on the server)
async function loadStats() {
    const response = await fetch("/stats/shelves");

    if (!response.ok) {
        return;
    }

    const stats = await response.json();
    shelfStats.replaceChildren();

    stats.forEach(row => {
        const item = document.createElement("li");
        item.textContent = row.shelf + ": " + row.books + " books, rating " +
            row.averageRating.toFixed(1) + ", " + row.pagesRead + " pages read";
        shelfStats.appendChild(item);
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

        booksData = books;
        applyFilters();
        await loadStats();
    } catch (error) {
        showMessage(error.message, true);
    }
}

// Filters the loaded books by status and shelf
function applyFilters() {
    const filtered = booksData.filter(book =>
        (!statusFilter.value || book.status === statusFilter.value) &&
        (!shelfFilter.value || String(book.shelfId) === shelfFilter.value)
    );

    displayBooks(filtered);
}

statusFilter.addEventListener("change", applyFilters);
shelfFilter.addEventListener("change", applyFilters);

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
        const shelf = document.createElement("p");
        const bookShelf = shelvesData.find(s => s.id === book.shelfId);
        shelf.textContent = "Shelf: " + (bookShelf ? bookShelf.name : "No shelf");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";
        editButton.addEventListener("click", () => editBook(book));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", () => deleteBook(book.id));

        const info = document.createElement("div");
        info.append(bookTitle, author, category, year, isbn, shelf, status, rating);

        // reading progress is shown only when both numbers are known
        if (book.totalPages && book.currentPage != null) {
            const percent = Math.round(book.currentPage * 100 / book.totalPages);

            const bar = document.createElement("progress");
            bar.max = book.totalPages;
            bar.value = book.currentPage;

            const text = document.createElement("p");
            text.textContent = "Page " + book.currentPage + " of " +
                book.totalPages + " (" + percent + "%)";

            info.append(text, bar);
        }

        const actions = document.createElement("div");
        actions.className = "book-actions";
        actions.append(editButton, deleteButton);

        card.append(info, actions);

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
        rating: ratingInput.value ? Number(ratingInput.value) : null,
        totalPages: totalPagesInput.value ? Number(totalPagesInput.value) : null,
        currentPage: currentPageInput.value ? Number(currentPageInput.value) : null,
        shelfId: shelfSelect.value ? Number(shelfSelect.value) : null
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
    shelfSelect.value = book.shelfId || "";
    totalPagesInput.value = book.totalPages || "";
    currentPageInput.value = book.currentPage ?? "";

    formTitle.textContent = "Edit Book";
    submitButton.textContent = "Update Book";
    cancelButton.hidden = false;

    formTitle.scrollIntoView({ behavior: "smooth" });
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
    statusFilter.value = "";
    shelfFilter.value = "";
    loadBooks();
});


// Loads data when the page opens
async function initializePage() {
    await loadAuthors();
    await loadCategories();
    await loadShelves();
    await loadBooks();
}

initializePage();