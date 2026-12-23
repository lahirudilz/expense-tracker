package com.expensetracker.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
        String fullName,

        @NotBlank(message = "Currency code is required")
        @Pattern(regexp = "^[A-Z]{3}$", message = "Currency code must be a 3-letter uppercase ISO code (e.g. LKR)")
        String currencyCode,

        @NotBlank(message = "Timezone is required")
        @Size(max = 64, message = "Timezone must be at most 64 characters")
        String timezone
) {
}
