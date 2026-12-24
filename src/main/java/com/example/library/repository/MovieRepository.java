package com.example.library.repository;

import com.example.library.Movie;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface MovieRepository extends CrudRepository<Movie, Long> {
}
