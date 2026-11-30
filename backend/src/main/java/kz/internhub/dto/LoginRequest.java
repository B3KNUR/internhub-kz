package kz.internhub.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank String email,
        @NotBlank @MaxUtf8Bytes(72) String password) {

    public LoginRequest {
        email = email == null ? null : email.strip();
    }
}
