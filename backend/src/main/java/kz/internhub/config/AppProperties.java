package kz.internhub.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.core.io.Resource;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;
import java.util.List;

/** Typed view of the "app" section in application.yml. Startup fails if a value is missing or invalid. */
@Validated
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        @Valid @NotNull Jwt jwt,
        @Valid @NotNull Admin admin,
        @Valid @NotNull Cors cors,
        @Valid @NotNull Seed seed) {

    public record Jwt(@NotBlank String secret, @NotNull Duration expiration) {
    }

    public record Admin(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8) String password,
            @NotBlank String fullName) {
    }

    public record Cors(@NotEmpty List<String> allowedOrigins) {
    }

    public record Seed(boolean enabled, @NotNull Resource location) {
    }
}
