package com.expensetracker.common.health;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/v1/health")
@Tag(name = "Health", description = "Service and database connectivity checks")
public class HealthController {

    private final JdbcTemplate jdbcTemplate;
    private final String serviceName;
    private final String appVersion;

    public HealthController(
            JdbcTemplate jdbcTemplate,
            @Value("${spring.application.name:expense-tracker-backend}") String serviceName,
            @Value("${app.version:0.1.0-SNAPSHOT}") String appVersion
    ) {
        this.jdbcTemplate = jdbcTemplate;
        this.serviceName = serviceName;
        this.appVersion = appVersion;
    }

    @GetMapping
    @Operation(summary = "Check API and PostgreSQL database health")
    public ResponseEntity<HealthResponse> checkHealth() {
        boolean databaseUp = isDatabaseReachable();
        HealthResponse response = new HealthResponse(
                databaseUp ? "UP" : "DEGRADED",
                serviceName,
                appVersion,
                databaseUp ? "UP" : "DOWN",
                Instant.now()
        );
        HttpStatus status = databaseUp ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
        return ResponseEntity.status(status).body(response);
    }

    private boolean isDatabaseReachable() {
        try {
            Integer result = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            return result != null && result == 1;
        } catch (RuntimeException ex) {
            return false;
        }
    }
}
