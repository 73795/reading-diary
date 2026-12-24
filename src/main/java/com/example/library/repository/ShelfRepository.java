package com.example.library.repository;

import com.example.library.Shelf;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface ShelfRepository extends CrudRepository<Shelf, Long> {

    boolean existsByName(String name);
}