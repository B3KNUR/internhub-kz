package kz.internhub.dto;

import kz.internhub.model.Major;
import kz.internhub.model.Vacancy;

import java.time.Instant;
import java.time.LocalDate;

public record VacancyResponse(
        Long id,
        String title,
        Major major,
        String employer,
        String location,
        String description,
        String requirements,
        boolean experienceRequired,
        boolean verified,
        String pay,
        LocalDate deadline,
        String applyUrl,
        Instant createdAt) {

    public static VacancyResponse from(Vacancy vacancy) {
        return new VacancyResponse(
                vacancy.getId(),
                vacancy.getTitle(),
                vacancy.getMajor(),
                vacancy.getEmployer(),
                vacancy.getLocation(),
                vacancy.getDescription(),
                vacancy.getRequirements(),
                vacancy.isExperienceRequired(),
                vacancy.isVerified(),
                vacancy.getPay(),
                vacancy.getDeadline(),
                vacancy.getApplyUrl(),
                vacancy.getCreatedAt());
    }
}
