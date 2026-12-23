package com.expensetracker.security;

import org.junit.jupiter.api.Test;

import java.util.Base64;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String TEST_SECRET = Base64.getEncoder()
            .encodeToString("0123456789abcdef0123456789abcdef".getBytes());

    @Test
    void generatesAndParsesValidAccessToken() {
        JwtService jwtService = new JwtService(new JwtProperties(TEST_SECRET, 15, 30));
        UUID userId = UUID.randomUUID();

        String token = jwtService.generateAccessToken(userId, "user@example.com");
        AuthenticatedUser parsed = jwtService.parseAccessToken(token);

        assertThat(parsed).isNotNull();
        assertThat(parsed.id()).isEqualTo(userId);
        assertThat(parsed.email()).isEqualTo("user@example.com");
    }

    @Test
    void rejectsTamperedToken() {
        JwtService jwtService = new JwtService(new JwtProperties(TEST_SECRET, 15, 30));
        String token = jwtService.generateAccessToken(UUID.randomUUID(), "user@example.com");

        String tampered = token.substring(0, token.length() - 2) + "xx";
        assertThat(jwtService.parseAccessToken(tampered)).isNull();
    }

    @Test
    void hashesRefreshTokenDeterministicallyTo64HexChars() {
        JwtService jwtService = new JwtService(new JwtProperties(TEST_SECRET, 15, 30));
        String raw = jwtService.generateRefreshToken();

        String hash1 = jwtService.hashRefreshToken(raw);
        String hash2 = jwtService.hashRefreshToken(raw);

        assertThat(hash1).hasSize(64);
        assertThat(hash1).isEqualTo(hash2);
        assertThat(hash1).isNotEqualTo(raw);
    }

    @Test
    void rejectsShortSecretKey() {
        String shortSecret = Base64.getEncoder().encodeToString("too-short".getBytes());
        assertThatThrownBy(() -> new JwtService(new JwtProperties(shortSecret, 15, 30)))
                .isInstanceOf(IllegalStateException.class);
    }
}
