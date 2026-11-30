package kz.internhub;

import kz.internhub.model.Role;
import kz.internhub.model.User;
import org.junit.jupiter.api.Test;

import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthTest extends IntegrationTest {

    @Test
    void registerCreatesAStudentAndReturnsAToken() throws Exception {
        postJson("/api/auth/register", registration("New.Student@Example.com"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.role").value("STUDENT"))
                .andExpect(jsonPath("$.fullName").value("Test Student"));

        User saved = userRepository.findByEmail("new.student@example.com").orElseThrow();
        assertThat(saved.getRole()).isEqualTo(Role.STUDENT);
        assertThat(saved.getPasswordHash()).startsWith("$2").doesNotContain(STUDENT_PASSWORD);
    }

    @Test
    void registerRejectsADuplicateEmailIgnoringCase() throws Exception {
        studentAuthorization("student@example.com");

        postJson("/api/auth/register", registration("STUDENT@example.com"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Email is already registered"));
    }

    @Test
    void registerRejectsInvalidData() throws Exception {
        Map<String, Object> body = new HashMap<>();
        body.put("fullName", " ");
        body.put("email", "not-an-email");
        body.put("password", "short");

        postJson("/api/auth/register", body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation failed"))
                .andExpect(jsonPath("$.details.length()").value(4));
    }

    @Test
    void registerRejectsAPasswordLongerThanBcryptAccepts() throws Exception {
        Map<String, Object> body = new HashMap<>(registration("student@example.com"));
        // 40 Cyrillic letters are 80 bytes in UTF-8
        body.put("password", "ж".repeat(40));

        postJson("/api/auth/register", body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details[0]").value("password: is too long (maximum 72 bytes)"));
    }

    @Test
    void registerRejectsAMalformedBody() throws Exception {
        Map<String, Object> body = new HashMap<>(registration("student@example.com"));
        body.put("major", "ASTROLOGY");

        postJson("/api/auth/register", body)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Malformed request body"));
    }

    @Test
    void studentCanLogIn() throws Exception {
        studentAuthorization("student@example.com");

        postJson("/api/auth/login", Map.of("email", "Student@Example.com", "password", STUDENT_PASSWORD))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.role").value("STUDENT"))
                .andExpect(jsonPath("$.fullName").value("Test Student"));
    }

    @Test
    void adminCreatedAtStartupCanLogIn() throws Exception {
        postJson("/api/auth/login", Map.of(
                "email", properties.admin().email(),
                "password", properties.admin().password()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ADMIN"));
    }

    @Test
    void loginRejectsAWrongPassword() throws Exception {
        studentAuthorization("student@example.com");

        postJson("/api/auth/login", Map.of("email", "student@example.com", "password", "wrong-password"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid email or password"));
    }

    @Test
    void loginRejectsAnUnknownEmail() throws Exception {
        postJson("/api/auth/login", Map.of("email", "nobody@example.com", "password", STUDENT_PASSWORD))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid email or password"));
    }

    @Test
    void wrongHttpMethodReturnsJsonError() throws Exception {
        mockMvc.perform(post("/api/vacancies").header("Authorization", adminAuthorization()))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.error").value("Method Not Allowed"));
    }
}
