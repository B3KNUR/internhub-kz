package kz.internhub.dto;

import kz.internhub.model.Major;
import kz.internhub.model.Role;
import kz.internhub.model.User;

public record UserResponse(Long id, String fullName, String email, Major major, Role role) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(), user.getFullName(), user.getEmail(), user.getMajor(), user.getRole());
    }
}
