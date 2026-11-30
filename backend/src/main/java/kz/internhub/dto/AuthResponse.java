package kz.internhub.dto;

import kz.internhub.model.Role;

public record AuthResponse(String token, Role role, String fullName) {
}
