package com.example.library;

import io.micronaut.runtime.EmbeddedApplication;
import io.micronaut.test.extensions.junit5.annotation.MicronautTest;
import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.client.HttpClient;
import io.micronaut.http.client.annotation.Client;
import io.micronaut.http.client.exceptions.HttpClientResponseException;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Assertions;

import jakarta.inject.Inject;

@MicronautTest
class LibraryCatalogueTest {

    @Inject
    EmbeddedApplication<?> application;

    @Inject
    @Client("/")
    HttpClient client;

    @Test
    void testItWorks() {
        Assertions.assertTrue(application.isRunning());
    }

    @Test
    void testGetAllBooks() {
        HttpResponse<String> response = client.toBlocking()
                .exchange(HttpRequest.GET("/books"), String.class);

        Assertions.assertEquals(HttpStatus.OK, response.getStatus());
    }

    @Test
    void testInvalidBook() {
        Book book = new Book("", "123456789", 2020, 1L, 1L);

        HttpClientResponseException exception = Assertions.assertThrows(
                HttpClientResponseException.class,
                () -> client.toBlocking().exchange(
                        HttpRequest.POST("/books", book),
                        String.class
                )
        );

        Assertions.assertEquals(HttpStatus.BAD_REQUEST, exception.getStatus());
    }

    @Test
    void testUpdateSavesStatusAndRating() {
        Book book = new Book("Dune", "111222333", 1965, 1L, 1L);
        Book saved = client.toBlocking()
                .retrieve(HttpRequest.POST("/books", book), Book.class);

        saved.setStatus(BookStatus.COMPLETED);
        saved.setRating(9);
        client.toBlocking().exchange(HttpRequest.PUT("/books/" + saved.getId(), saved));

        Book updated = client.toBlocking()
                .retrieve(HttpRequest.GET("/books/" + saved.getId()), Book.class);

        Assertions.assertEquals(BookStatus.COMPLETED, updated.getStatus());
        Assertions.assertEquals(9, updated.getRating());
    }
    @Test
    void testBookCanBePutOnShelf() {
        Shelf shelf = client.toBlocking()
                .retrieve(HttpRequest.POST("/shelves", new Shelf("Favorites")), Shelf.class);

        Book book = client.toBlocking().retrieve(HttpRequest.POST("/books",
                new Book("Emma", "444555666", 1815, 1L, 1L)), Book.class);

        book.setShelfId(shelf.getId());
        client.toBlocking().exchange(HttpRequest.PUT("/books/" + book.getId(), book));

        Book updated = client.toBlocking()
                .retrieve(HttpRequest.GET("/books/" + book.getId()), Book.class);

        Assertions.assertEquals(shelf.getId(), updated.getShelfId());
    }

    @Test
    void testReadingProgress() {
        Book book = client.toBlocking().retrieve(HttpRequest.POST("/books",
                new Book("Ulysses", "777888999", 1922, 1L, 1L)), Book.class);

        book.setTotalPages(700);
        book.setCurrentPage(100);
        client.toBlocking().exchange(HttpRequest.PUT("/books/" + book.getId(), book));

        Book updated = client.toBlocking()
                .retrieve(HttpRequest.GET("/books/" + book.getId()), Book.class);
        Assertions.assertEquals(100, updated.getCurrentPage());

        book.setCurrentPage(800);
        HttpClientResponseException error = Assertions.assertThrows(
                HttpClientResponseException.class,
                () -> client.toBlocking().exchange(
                        HttpRequest.PUT("/books/" + book.getId(), book)));
        Assertions.assertEquals(HttpStatus.BAD_REQUEST, error.getStatus());
    }

    @Test
    void testFilterIgnoresCase() {
        client.toBlocking().exchange(HttpRequest.POST("/books",
                new Book("Hamlet", "121212121", 1603, 1L, 1L)));

        String result = client.toBlocking()
                .retrieve(HttpRequest.GET("/books/filter?title=haml&status=PLANNED"));

        Assertions.assertTrue(result.contains("Hamlet"));
    }


}