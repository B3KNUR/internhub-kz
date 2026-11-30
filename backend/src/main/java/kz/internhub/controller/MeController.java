package kz.internhub.controller;

import kz.internhub.dto.UserResponse;
import kz.internhub.dto.VacancyResponse;
import kz.internhub.service.SavedVacancyService;
import kz.internhub.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Endpoints for the signed-in student. */
@RestController
@RequestMapping("/api/me")
public class MeController {

    private final UserService userService;
    private final SavedVacancyService savedVacancyService;

    public MeController(UserService userService, SavedVacancyService savedVacancyService) {
        this.userService = userService;
        this.savedVacancyService = savedVacancyService;
    }

    @GetMapping
    public UserResponse profile(@AuthenticationPrincipal Jwt jwt) {
        return UserResponse.from(userService.getAuthenticatedUser(jwt.getSubject()));
    }

    @GetMapping("/saved")
    public List<VacancyResponse> saved(@AuthenticationPrincipal Jwt jwt) {
        return savedVacancyService.list(jwt.getSubject());
    }

    @PostMapping("/saved/{vacancyId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void save(@AuthenticationPrincipal Jwt jwt, @PathVariable Long vacancyId) {
        savedVacancyService.save(jwt.getSubject(), vacancyId);
    }

    @DeleteMapping("/saved/{vacancyId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@AuthenticationPrincipal Jwt jwt, @PathVariable Long vacancyId) {
        savedVacancyService.remove(jwt.getSubject(), vacancyId);
    }
}
