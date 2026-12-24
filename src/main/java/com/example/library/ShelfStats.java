package com.example.library;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record ShelfStats(String shelf, long books, double averageRating, long pagesRead) {
}