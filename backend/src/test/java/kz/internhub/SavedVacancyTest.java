package kz.internhub;

import kz.internhub.model.Major;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class SavedVacancyTest extends IntegrationTest {

    private Long vacancyId;
    private String student;

    @BeforeEach
    void setUp() throws Exception {
        vacancyId = createVacancy("Saved one", Major.LAW, false, true);
        student = studentAuthorization("student@example.com");
    }

    private void save(String authorization) throws Exception {
        mockMvc.perform(post("/api/me/saved/{id}", vacancyId).header(HttpHeaders.AUTHORIZATION, authorization))
                .andExpect(status().isNoContent());
    }

    private void expectSavedCount(String authorization, int count) throws Exception {
        mockMvc.perform(get("/api/me/saved").header(HttpHeaders.AUTHORIZATION, authorization))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(count));
    }

    @Test
    void profileShowsTheStudentsMajor() throws Exception {
        mockMvc.perform(get("/api/me").header(HttpHeaders.AUTHORIZATION, student))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("student@example.com"))
                .andExpect(jsonPath("$.major").value("LAW"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void savingTwiceKeepsOneEntry() throws Exception {
        save(student);
        save(student);

        expectSavedCount(student, 1);
    }

    @Test
    void removingIsRepeatable() throws Exception {
        save(student);

        for (int attempt = 0; attempt < 2; attempt++) {
            mockMvc.perform(delete("/api/me/saved/{id}", vacancyId).header(HttpHeaders.AUTHORIZATION, student))
                    .andExpect(status().isNoContent());
        }
        expectSavedCount(student, 0);
    }

    @Test
    void studentsSeeOnlyTheirOwnSavedVacancies() throws Exception {
        save(student);
        String other = studentAuthorization("other@example.com");

        expectSavedCount(student, 1);
        expectSavedCount(other, 0);
    }

    @Test
    void savingAMissingVacancyReturnsNotFound() throws Exception {
        mockMvc.perform(post("/api/me/saved/{id}", 999_999).header(HttpHeaders.AUTHORIZATION, student))
                .andExpect(status().isNotFound());
    }

    @Test
    void deletingAVacancyRemovesItFromSavedLists() throws Exception {
        save(student);

        mockMvc.perform(delete("/api/admin/vacancies/{id}", vacancyId)
                        .header(HttpHeaders.AUTHORIZATION, adminAuthorization()))
                .andExpect(status().isNoContent());

        expectSavedCount(student, 0);
        assertThat(savedVacancyRepository.count()).isZero();
    }
}
