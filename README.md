# Reading Diary

A web application for keeping track of books and movies. Semester project for Team Project IT, built by a team of two.

**Live application:** https://reading-diary-0ger.onrender.com

- Books: https://reading-diary-0ger.onrender.com/index.html
- Movies: https://reading-diary-0ger.onrender.com/movies.html

The application runs on a free hosting plan, so the first request may take about a minute.

**Repository:** https://github.com/73795/reading-diary

## Team and contributions

| Student | ID | Contribution |
|---|---|---|
| Banu Asgarova | 73795 | Book management and authors, public book API, reading status and rating, shelves, reading progress, book search and filters, shelf statistics, book tests, initial Dockerfile and documentation |
| Alina | 73686 | Movie CRUD (REST API and web page), movie validation, movie search, rating, filters, sorting and statistics, movie tests, page design |

Work was done on separate branches and merged into `main` through Pull Requests.

## Features

**Books**
- Add, edit, delete and search books; add authors
- Reading status (planned, in progress, completed) and rating from 1 to 10
- REST API for shelves, reading progress, filtering and shelf statistics

**Movies**
- Add, edit and delete movies
- Watched flag and rating from 1 to 10
- Search by title, filter by watched status, sort by rating or year, statistics

## Technologies

Java 21, Micronaut, PostgreSQL, Flyway, HTML, CSS, JavaScript, Gradle, Docker, Render.

## Architecture

```mermaid
flowchart LR
    U[Browser<br>HTML, CSS, JavaScript] -- REST / JSON --> C[Controllers]
    subgraph A[Micronaut application on Render]
        C --> S[BookService]
        C --> R[Repositories]
        S --> R
    end
    R --> D[(PostgreSQL)]
    C -- shelf statistics SQL --> D
```

- `controller/` - REST endpoints
- `service/` - book business logic
- `repository/` - database access
- `src/main/resources/db/migration/` - database schema (Flyway)
- `src/main/resources/public/` - web pages

## REST API

| Method | Endpoint | Description |
|---|---|---|
| GET, POST | `/books` | List or create books |
| GET, PUT, DELETE | `/books/{id}` | Get, update or delete a book |
| GET | `/books/search?title=Dune` | Search books by title |
| GET | `/books/filter?title=&status=&shelfId=` | Filter books |
| GET | `/api/books` | Books with author and genre names |
| GET, POST | `/authors` | List or create authors |
| GET | `/categories` | List categories |
| GET, POST | `/shelves` | List or create shelves |
| DELETE | `/shelves/{id}` | Delete a shelf |
| GET | `/stats/shelves` | Statistics per shelf |
| GET, POST | `/api/movies` | List or create movies |
| GET, PUT, DELETE | `/api/movies/{id}` | Get, update or delete a movie |

### Example: create a movie

```http
POST /api/movies
Content-Type: application/json

{
  "title": "One Day",
  "director": "Lone Scherfig",
  "year": 2011,
  "genre": "Romantic drama",
  "watched": true,
  "rating": 8
}
```

The response is `201 Created` with the saved movie, including its `id`. The title is required, `year` must be between 1888 and 2100, and `rating` between 1 and 10. Invalid data returns `400 Bad Request`.

### Example: create a book

```http
POST /books
Content-Type: application/json

{
  "title": "Quo Vadis",
  "publicationYear": 1896,
  "authorId": 1,
  "categoryId": 1,
  "status": "COMPLETED",
  "rating": 10
}
```

Use IDs returned by `/authors` and `/categories`.

## Running locally

Requirements: Java 21 and PostgreSQL.

1. Clone the repository:
   ```bash
   git clone https://github.com/73795/reading-diary.git
   cd reading-diary
   ```
2. Create a PostgreSQL database named `readingdiary`.
3. Set the database password and start the application (PowerShell):
   ```powershell
   $env:DB_PASSWORD="your_password"
   .\gradlew.bat run
   ```
4. Open http://localhost:8080

Flyway creates the tables automatically.

| Variable | Default |
|---|---|
| `JDBC_URL` | `jdbc:postgresql://localhost:5432/readingdiary` |
| `DB_USERNAME` | `postgres` |
| `DB_PASSWORD` | required |

Tests use the settings in `src/test/resources/application-test.properties`:

```powershell
.\gradlew.bat test
```

## Screenshots

### Books

![Books page](screenshots/books.png)

### Movies

![Movies page](screenshots/movies.png)
