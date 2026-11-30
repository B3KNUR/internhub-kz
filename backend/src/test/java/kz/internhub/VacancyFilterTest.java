package kz.internhub;

import kz.internhub.model.Major;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.empty;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class VacancyFilterTest extends IntegrationTest {

    private Long lawBeginnerVerifiedId;

    @BeforeEach
    void createVacancies() {
        lawBeginnerVerifiedId = createVacancy("Law beginner verified", Major.LAW, false, true);
        createVacancy("Law experienced unverified", Major.LAW, true, false);
        createVacancy("Economics beginner unverified", Major.ECONOMICS, false, false);
        createVacancy("Journalism experienced verified", Major.JOURNALISM, true, true);
    }

    @Test
    void returnsAllVacanciesNewestFirstWithoutFilters() throws Exception {
        mockMvc.perform(get("/api/vacancies"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4))
                .andExpect(jsonPath("$[0].title").value("Journalism experienced verified"))
                .andExpect(jsonPath("$[3].title").value("Law beginner verified"));
    }

    @Test
    void filtersByMajor() throws Exception {
        mockMvc.perform(get("/api/vacancies").param("major", "LAW"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title", containsInAnyOrder(
                        "Law beginner verified", "Law experienced unverified")));
    }

    @Test
    void treatsAnEmptyMajorAsNoFilter() throws Exception {
        mockMvc.perform(get("/api/vacancies").param("major", ""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4));
    }

    @Test
    void filtersVacanciesThatNeedNoExperience() throws Exception {
        mockMvc.perform(get("/api/vacancies").param("noExperience", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title", containsInAnyOrder(
                        "Law beginner verified", "Economics beginner unverified")));
    }

    @Test
    void filtersVerifiedVacancies() throws Exception {
        mockMvc.perform(get("/api/vacancies").param("verifiedOnly", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title", containsInAnyOrder(
                        "Law beginner verified", "Journalism experienced verified")));
    }

    @Test
    void combinesFilters() throws Exception {
        mockMvc.perform(get("/api/vacancies")
                        .param("major", "LAW")
                        .param("noExperience", "true")
                        .param("verifiedOnly", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title", containsInAnyOrder("Law beginner verified")));
    }

    @Test
    void returnsAnEmptyListWhenNothingMatches() throws Exception {
        mockMvc.perform(get("/api/vacancies").param("major", "PHILOLOGY"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", empty()));
    }

    @Test
    void rejectsAnUnknownMajor() throws Exception {
        mockMvc.perform(get("/api/vacancies").param("major", "ASTROLOGY"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Invalid request parameter"))
                .andExpect(jsonPath("$.details[0]").value("major: invalid value"));
    }

    @Test
    void returnsOneVacancy() throws Exception {
        mockMvc.perform(get("/api/vacancies/{id}", lawBeginnerVerifiedId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Law beginner verified"))
                .andExpect(jsonPath("$.deadline").value("2026-12-31"));
    }

    @Test
    void returnsNotFoundForAMissingVacancy() throws Exception {
        mockMvc.perform(get("/api/vacancies/{id}", 999_999))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Vacancy not found"));
    }
}
