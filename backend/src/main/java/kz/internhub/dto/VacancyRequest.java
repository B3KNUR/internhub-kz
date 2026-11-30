package kz.internhub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import kz.internhub.model.Major;

import java.time.LocalDate;

public record VacancyRequest(
        @NotBlank @Size(max = 200) String title,
        @NotNull Major major,
        @NotBlank @Size(max = 200) String employer,
        @NotBlank @Size(max = 100) String location,
        @NotBlank @Size(max = 4000) String description,
        @NotBlank @Size(max = 4000) String requirements,
        @NotNull Boolean experienceRequired,
        @NotNull Boolean verified,
        @NotBlank @Size(max = 100) String pay,
        @NotNull LocalDate deadline,
        @NotBlank @Size(max = 500)
        @Pattern(regexp = "(?i)https?://\\S+", message = "must start with http:// or https://")
        String applyUrl) {

    public VacancyRequest {
        applyUrl = applyUrl == null ? null : applyUrl.strip();
    }
}
