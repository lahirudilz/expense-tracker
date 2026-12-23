package com.expensetracker.auth;

import com.expensetracker.auth.dto.AuthResponse;
import com.expensetracker.auth.dto.LoginRequest;
import com.expensetracker.auth.dto.RefreshTokenRequest;
import com.expensetracker.auth.dto.RegisterRequest;
import com.expensetracker.common.error.AppException;
import com.expensetracker.security.JwtProperties;
import com.expensetracker.security.JwtService;
import com.expensetracker.user.User;
import com.expensetracker.user.UserMapper;
import com.expensetracker.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final String TEST_SECRET = Base64.getEncoder()
            .encodeToString("0123456789abcdef0123456789abcdef".getBytes());

    @Mock
    private UserRepository userRepository;

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtService = new JwtService(new JwtProperties(TEST_SECRET, 15, 30));
        authService = new AuthService(
                userRepository,
                refreshTokenRepository,
                passwordEncoder,
                jwtService,
                new UserMapper()
        );
    }

    @Test
    void registerRejectsDuplicateEmailWithConflict() {
        when(userRepository.existsByEmailIgnoreCase("alice@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(new RegisterRequest("Alice", "Alice@Example.com", "StrongPass123")))
                .isInstanceOf(AppException.class)
                .extracting(ex -> ((AppException) ex).getStatus())
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void loginRejectsWrongPasswordWithUnauthorized() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("alice@example.com");
        user.setFullName("Alice");
        user.setPasswordHash(passwordEncoder.encode("CorrectPass123"));

        when(userRepository.findByEmailIgnoreCase("alice@example.com")).thenReturn(Optional.of(user));

        assertThatThrownBy(() -> authService.login(new LoginRequest("alice@example.com", "WrongPass123")))
                .isInstanceOf(AppException.class)
                .extracting(ex -> ((AppException) ex).getStatus())
                .isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void refreshRotatesTokenAndStoresOnlyHash() {
        UUID userId = UUID.randomUUID();
        UUID familyId = UUID.randomUUID();
        String rawRefresh = "raw-refresh-token-value";
        String tokenHash = jwtService.hashRefreshToken(rawRefresh);

        RefreshToken existing = new RefreshToken();
        existing.setId(UUID.randomUUID());
        existing.setUserId(userId);
        existing.setTokenHash(tokenHash);
        existing.setTokenFamilyId(familyId);
        existing.setExpiresAt(Instant.now().plusSeconds(3600));

        User user = new User();
        user.setId(userId);
        user.setEmail("alice@example.com");
        user.setFullName("Alice");

        when(refreshTokenRepository.findByTokenHash(tokenHash)).thenReturn(Optional.of(existing));
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        AuthResponse response = authService.refresh(new RefreshTokenRequest(rawRefresh));

        assertThat(existing.getRevokedAt()).isNotNull();
        assertThat(response.accessToken()).isNotBlank();
        assertThat(response.refreshToken()).isNotBlank().isNotEqualTo(rawRefresh);
        verify(refreshTokenRepository).save(existing);
    }

    @Test
    void refreshReuseRevokesEntireTokenFamily() {
        UUID familyId = UUID.randomUUID();
        String reusedRaw = "already-rotated-token";
        String tokenHash = jwtService.hashRefreshToken(reusedRaw);

        RefreshToken revoked = new RefreshToken();
        revoked.setId(UUID.randomUUID());
        revoked.setUserId(UUID.randomUUID());
        revoked.setTokenHash(tokenHash);
        revoked.setTokenFamilyId(familyId);
        revoked.setExpiresAt(Instant.now().plusSeconds(3600));
        revoked.setRevokedAt(Instant.now().minusSeconds(60));

        when(refreshTokenRepository.findByTokenHash(tokenHash)).thenReturn(Optional.of(revoked));

        assertThatThrownBy(() -> authService.refresh(new RefreshTokenRequest(reusedRaw)))
                .isInstanceOf(AppException.class)
                .extracting(ex -> ((AppException) ex).getStatus())
                .isEqualTo(HttpStatus.UNAUTHORIZED);

        verify(refreshTokenRepository).revokeAllActiveByFamilyId(eq(familyId), any(Instant.class));
    }
}
