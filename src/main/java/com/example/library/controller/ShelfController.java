package com.example.library.controller;

import com.example.library.Shelf;
import com.example.library.repository.ShelfRepository;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.annotation.*;
import io.micronaut.validation.Validated;
import jakarta.validation.Valid;

@Validated
@Controller("/shelves")
public class ShelfController {

    private final ShelfRepository shelfRepository;

    public ShelfController(ShelfRepository shelfRepository) {
        this.shelfRepository = shelfRepository;
    }

    @Get
    public Iterable<Shelf> getAllShelves() {
        return shelfRepository.findAll();
    }

    @Post
    public HttpResponse<Shelf> createShelf(@Body @Valid Shelf shelf) {
        if (shelfRepository.existsByName(shelf.getName())) {
            return HttpResponse.status(HttpStatus.CONFLICT);
        }
        return HttpResponse.created(shelfRepository.save(shelf));
    }

    @Delete("/{id}")
    public HttpResponse<?> deleteShelf(Long id) {
        if (!shelfRepository.existsById(id)) {
            return HttpResponse.notFound();
        }
        shelfRepository.deleteById(id);
        return HttpResponse.noContent();
    }
}