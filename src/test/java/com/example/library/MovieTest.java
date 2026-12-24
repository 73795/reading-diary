package com.example.library;

import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.client.HttpClient;
import io.micronaut.http.client.annotation.Client;
import io.micronaut.http.client.exceptions.HttpClientResponseException;
import io.micronaut.test.extensions.junit5.annotation.MicronautTest;
import jakarta.inject.Inject;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

@MicronautTest
class MovieTest {

    @Inject
    @Client("/")
    HttpClient client;

    @Test
    void createReturns201() {
        Movie movie = new Movie();
        movie.setTitle("Dune");
        movie.setYear(2021);

        var response = client.toBlocking()
                .exchange(HttpRequest.POST("/api/movies", movie), String.class);

        Assertions.assertEquals(HttpStatus.CREATED, response.getStatus());
    }

    @Test
    void blankTitleReturns400() {
        Movie movie = new Movie();
        movie.setTitle("");

        var error = Assertions.assertThrows(HttpClientResponseException.class,
                () -> client.toBlocking()
                        .exchange(HttpRequest.POST("/api/movies", movie), String.class));

        Assertions.assertEquals(HttpStatus.BAD_REQUEST, error.getStatus());
    }

    @Test
    void missingMovieReturns404() {
        var error = Assertions.assertThrows(HttpClientResponseException.class,
                () -> client.toBlocking()
                        .exchange(HttpRequest.GET("/api/movies/999999"), String.class));

        Assertions.assertEquals(HttpStatus.NOT_FOUND, error.getStatus());
    }

    @Test
    void ratingAboveTenReturns400() {
        Movie movie = new Movie();
        movie.setTitle("Dune");
        movie.setRating(11);

        var error = Assertions.assertThrows(HttpClientResponseException.class,
                () -> client.toBlocking()
                        .exchange(HttpRequest.POST("/api/movies", movie), String.class));

        Assertions.assertEquals(HttpStatus.BAD_REQUEST, error.getStatus());
    }
}
