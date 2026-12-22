package com.expensetracker.common.health;

import java.time.Instant;

public record HealthResponse(
        String status,
        String service,
        String version,
        String database,
        Instant timestamp
) {
}
