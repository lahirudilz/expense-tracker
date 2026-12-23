package com.expensetracker.auth.dto;

public record LogoutRequest(
        String refreshToken
) {
}
