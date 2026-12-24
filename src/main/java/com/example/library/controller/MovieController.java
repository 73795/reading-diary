package com.example.library.controller;

import com.example.library.Movie;
import com.example.library.repository.MovieRepository;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.annotation.*;
import io.micronaut.scheduling.TaskExecutors;
import io.micronaut.scheduling.annotation.ExecuteOn;
import io.micronaut.validation.Validated;
import jakarta.validation.Valid;

@Validated
@Controller("/api/movies")
@ExecuteOn(TaskExecutors.BLOCKING)
public class MovieController {

    private final MovieRepository repository;

    public MovieController(MovieRepository repository) {
        this.repository = repository;
    }

    @Get
    public Iterable<Movie> getAll() {
        return repository.findAll();
    }

    @Get("/{id}")
    public HttpResponse<Movie> getById(Long id) {
        return repository.findById(id)
                .map(HttpResponse::ok)
                .orElse(HttpResponse.notFound());
    }

    @Post
    public HttpResponse<Movie> create(@Body @Valid Movie movie) {
        movie.setId(null);
        return HttpResponse.created(repository.save(movie));
    }

    @Put("/{id}")
    public HttpResponse<Movie> update(Long id, @Body @Valid Movie movie) {
        if (!repository.existsById(id)) {
            return HttpResponse.notFound();
        }
        movie.setId(id);
        return HttpResponse.ok(repository.update(movie));
    }

    @Delete("/{id}")
    public HttpResponse<?> delete(Long id) {
        if (!repository.existsById(id)) {
            return HttpResponse.notFound();
        }
        repository.deleteById(id);
        return HttpResponse.noContent();
    }
}
