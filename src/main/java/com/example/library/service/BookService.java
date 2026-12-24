package com.example.library.service;

import com.example.library.Book;
import com.example.library.repository.BookRepository;
import jakarta.inject.Singleton;

import java.util.Optional;

@Singleton
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public Iterable<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    public Optional<Book> getBookById(Long id) {
        return bookRepository.findById(id);
    }

    public Book createBook(Book book) {
        return bookRepository.save(book);
    }

    public Optional<Book> updateBook(Long id, Book updatedBook) {
        return bookRepository.findById(id).map(existingBook -> {
            existingBook.setTitle(updatedBook.getTitle());
            existingBook.setIsbn(updatedBook.getIsbn());
            existingBook.setPublicationYear(updatedBook.getPublicationYear());
            existingBook.setAuthorId(updatedBook.getAuthorId());
            existingBook.setCategoryId(updatedBook.getCategoryId());
            existingBook.setStatus(updatedBook.getStatus());
            existingBook.setRating(updatedBook.getRating());
            existingBook.setShelfId(updatedBook.getShelfId());

            Integer total = updatedBook.getTotalPages();
            Integer current = updatedBook.getCurrentPage();

            if ((total != null && total <= 0)
                    || (current != null && current < 0)
                    || (total != null && current != null && current > total)) {
                throw new io.micronaut.http.exceptions.HttpStatusException(
                        io.micronaut.http.HttpStatus.BAD_REQUEST, "Invalid page numbers");
            }

            existingBook.setTotalPages(total);
            existingBook.setCurrentPage(current);

            return bookRepository.update(existingBook);
        });
    }

    public boolean deleteBook(Long id) {
        if (!bookRepository.existsById(id)) {
            return false;
        }

        bookRepository.deleteById(id);
        return true;
    }
    public Iterable<Book> searchBooks(String title) {
        return bookRepository.findByTitleContains(title);
    }

    public java.util.List<Book> filterBooks(String title,
                                            com.example.library.BookStatus status, Long shelfId) {
        return java.util.stream.StreamSupport
                .stream(bookRepository.findAll().spliterator(), false)
                .filter(b -> title == null
                        || b.getTitle().toLowerCase().contains(title.toLowerCase()))
                .filter(b -> status == null || b.getStatus() == status)
                .filter(b -> shelfId == null || shelfId.equals(b.getShelfId()))
                .toList();
    }
}