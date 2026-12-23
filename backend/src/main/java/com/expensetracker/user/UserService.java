package com.expensetracker.user;

import com.expensetracker.common.error.AppException;
import com.expensetracker.user.dto.UpdateProfileRequest;
import com.expensetracker.user.dto.UserProfileResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZoneId;
import java.time.zone.ZoneRulesException;
import java.util.Currency;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public UserService(UserRepository userRepository, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(UUID userId) {
        User user = findOwnedUser(userId);
        return userMapper.toProfileResponse(user);
    }

    @Transactional
    public UserProfileResponse updateProfile(UUID userId, UpdateProfileRequest request) {
        validateCurrencyCode(request.currencyCode());
        validateTimezone(request.timezone());

        User user = findOwnedUser(userId);
        user.setFullName(request.fullName().trim());
        user.setCurrencyCode(request.currencyCode().trim());
        user.setTimezone(request.timezone().trim());

        User saved = userRepository.save(user);
        return userMapper.toProfileResponse(saved);
    }

    private User findOwnedUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User profile not found"));
    }

    private void validateCurrencyCode(String currencyCode) {
        try {
            Currency.getInstance(currencyCode);
        } catch (IllegalArgumentException ex) {
            throw new AppException(HttpStatus.BAD_REQUEST, "INVALID_CURRENCY", "Unsupported ISO currency code: " + currencyCode);
        }
    }

    private void validateTimezone(String timezone) {
        try {
            ZoneId.of(timezone);
        } catch (ZoneRulesException ex) {
            throw new AppException(HttpStatus.BAD_REQUEST, "INVALID_TIMEZONE", "Unsupported IANA timezone: " + timezone);
        }
    }
}
