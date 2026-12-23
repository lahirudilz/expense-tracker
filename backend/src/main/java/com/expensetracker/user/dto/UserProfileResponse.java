package com.expensetracker.user.dto;

import java.time.Instant;
import java.util.UUID;

public record UserProfileResponse(
        UUID id,
        String email,
        String fullName,
        String currencyCode,
        String timezone,
        String locale,
        Instant createdAt,
        Instant updatedAt
) {
}
