package com.example.library;

import io.micronaut.data.annotation.*;
import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.NotBlank;

@Serdeable
@MappedEntity("shelves")
public class Shelf {

    @Id
    @GeneratedValue
    private Long id;

    @NotBlank(message = "Shelf name cannot be empty")
    private String name;

    public Shelf() {
    }

    public Shelf(String name) {
        this.name = name;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
}