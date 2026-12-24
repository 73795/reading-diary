package com.example.library;

import io.micronaut.serde.annotation.Serdeable;
import io.micronaut.data.annotation.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Min;
import io.micronaut.core.annotation.Nullable;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;

@Serdeable
@MappedEntity("books")
public class Book {

    @Id
    @GeneratedValue
    private Long id;

    @NotBlank(message = "Book title cannot be empty")
    private String title;

    private String isbn;

    @Min(value = 1, message = "Publication year must be greater than 0")
    private Integer publicationYear;

    @MappedProperty("author_id")
    private Long authorId;

    @MappedProperty("category_id")
    private Long categoryId;

    @NotNull
    private BookStatus status = BookStatus.PLANNED;

    @Nullable
    @Min(1)
    @Max(10)
    private Integer rating;

    @Nullable
    private Long shelfId;

    @Nullable
    private Integer totalPages;

    @Nullable
    private Integer currentPage;

    @Nullable
    public Integer getTotalPages() { return totalPages; }

    public void setTotalPages(@Nullable Integer totalPages) { this.totalPages = totalPages; }

    @Nullable
    public Integer getCurrentPage() { return currentPage; }

    public void setCurrentPage(@Nullable Integer currentPage) { this.currentPage = currentPage; }

    @Nullable
    public Long getShelfId() {
        return shelfId;
    }

    public void setShelfId(@Nullable Long shelfId) {
        this.shelfId = shelfId;
    }

    public Book() {
    }

    public Book(String title, String isbn, Integer publicationYear,
                Long authorId, Long categoryId) {
        this.title = title;
        this.isbn = isbn;
        this.publicationYear = publicationYear;
        this.authorId = authorId;
        this.categoryId = categoryId;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getIsbn() {
        return isbn;
    }

    public Integer getPublicationYear() {
        return publicationYear;
    }

    public Long getAuthorId() {
        return authorId;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public BookStatus getStatus() {
        return status;
    }

    @Nullable
    public Integer getRating() {
        return rating;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setIsbn(String isbn) {
        this.isbn = isbn;
    }

    public void setPublicationYear(Integer publicationYear) {
        this.publicationYear = publicationYear;
    }

    public void setAuthorId(Long authorId) {
        this.authorId = authorId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public void setStatus(BookStatus status) {
        this.status = status;
    }

    public void setRating(@Nullable Integer rating) {
        this.rating = rating;
    }
}