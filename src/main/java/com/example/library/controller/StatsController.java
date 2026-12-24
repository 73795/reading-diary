package com.example.library.controller;

import com.example.library.ShelfStats;
import io.micronaut.data.jdbc.runtime.JdbcOperations;
import io.micronaut.http.annotation.Controller;
import io.micronaut.http.annotation.Get;
import io.micronaut.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Controller("/stats")
public class StatsController {

    private final JdbcOperations jdbc;

    public StatsController(JdbcOperations jdbc) {
        this.jdbc = jdbc;
    }

    @Get("/shelves")
    @Transactional
    public List<ShelfStats> shelfStats() {
        String sql = """
                SELECT s.name,
                       COUNT(b.id),
                       COALESCE(AVG(CAST(b.rating AS DECIMAL(10,2))), 0),
                       COALESCE(SUM(b.current_page), 0)
                FROM shelves s
                LEFT JOIN books b ON b.shelf_id = s.id
                GROUP BY s.id, s.name
                ORDER BY COUNT(b.id) DESC
                """;

        return jdbc.prepareStatement(sql, statement -> {
            List<ShelfStats> result = new ArrayList<>();
            try (var rows = statement.executeQuery()) {
                while (rows.next()) {
                    result.add(new ShelfStats(rows.getString(1), rows.getLong(2),
                            rows.getDouble(3), rows.getLong(4)));
                }
            }
            return result;
        });
    }
}