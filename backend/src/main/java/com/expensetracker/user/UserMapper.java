package com.expensetracker.user;

import com.expensetracker.user.dto.UserProfileResponse;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserProfileResponse toProfileResponse(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getCurrencyCode(),
                user.getTimezone(),
                user.getLocale(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
