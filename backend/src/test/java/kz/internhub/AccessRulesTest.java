package kz.internhub;

import kz.internhub.model.Major;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Anonymous, student and admin access to every protected endpoint. */
class AccessRulesTest extends IntegrationTest {

    private Long vacancyId;

    @BeforeEach
    void createExistingVacancy() {
        vacancyId = createVacancy("Existing", Major.LAW, false, true);
    }

    private List<MockHttpServletRequestBuilder> adminRequests() throws Exception {
        String body = objectMapper.writeValueAsString(vacancyRequest("New", Major.LAW, false, true));
        return List.of(
                request(HttpMethod.POST, "/api/admin/vacancies")
                        .contentType(MediaType.APPLICATION_JSON).content(body),
                request(HttpMethod.PUT, "/api/admin/vacancies/{id}", vacancyId)
                        .contentType(MediaType.APPLICATION_JSON).content(body),
                request(HttpMethod.DELETE, "/api/admin/vacancies/{id}", vacancyId));
    }

    private List<MockHttpServletRequestBuilder> studentRequests() {
        return List.of(
                request(HttpMethod.GET, "/api/me"),
                request(HttpMethod.GET, "/api/me/saved"),
                request(HttpMethod.POST, "/api/me/saved/{id}", vacancyId),
                request(HttpMethod.DELETE, "/api/me/saved/{id}", vacancyId));
    }

    @Test
    void anonymousCanReadVacancies() throws Exception {
        mockMvc.perform(get("/api/vacancies")).andExpect(status().isOk());
        mockMvc.perform(get("/api/vacancies/{id}", vacancyId)).andExpect(status().isOk());
    }

    @Test
    void anonymousCannotUseAdminEndpoints() throws Exception {
        for (MockHttpServletRequestBuilder adminRequest : adminRequests()) {
            mockMvc.perform(adminRequest)
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.error").value("Authentication required"));
        }
    }

    @Test
    void anonymousCannotUseStudentEndpoints() throws Exception {
        for (MockHttpServletRequestBuilder studentRequest : studentRequests()) {
            mockMvc.perform(studentRequest).andExpect(status().isUnauthorized());
        }
    }

    @Test
    void studentCannotUseAdminEndpoints() throws Exception {
        String student = studentAuthorization("student@example.com");
        for (MockHttpServletRequestBuilder adminRequest : adminRequests()) {
            mockMvc.perform(adminRequest.header(HttpHeaders.AUTHORIZATION, student))
                    .andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.error").value("Access denied"));
        }
    }

    @Test
    void studentCanUseStudentEndpoints() throws Exception {
        String student = studentAuthorization("student@example.com");
        for (MockHttpServletRequestBuilder studentRequest : studentRequests()) {
            mockMvc.perform(studentRequest.header(HttpHeaders.AUTHORIZATION, student))
                    .andExpect(status().is2xxSuccessful());
        }
    }

    @Test
    void adminCannotUseStudentEndpoints() throws Exception {
        String admin = adminAuthorization();
        for (MockHttpServletRequestBuilder studentRequest : studentRequests()) {
            mockMvc.perform(studentRequest.header(HttpHeaders.AUTHORIZATION, admin))
                    .andExpect(status().isForbidden());
        }
    }

    @Test
    void adminCanCreateUpdateAndDeleteVacancies() throws Exception {
        String admin = adminAuthorization();
        List<MockHttpServletRequestBuilder> requests = adminRequests();

        mockMvc.perform(requests.get(0).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("New"));
        mockMvc.perform(requests.get(1).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("New"));
        mockMvc.perform(requests.get(2).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/vacancies/{id}", vacancyId)).andExpect(status().isNotFound());
    }

    @Test
    void adminGetsValidationErrorsForABadVacancy() throws Exception {
        String body = """
                {"title": "", "major": "LAW", "applyUrl": "javascript:alert(1)"}
                """;
        mockMvc.perform(post("/api/admin/vacancies")
                        .header(HttpHeaders.AUTHORIZATION, adminAuthorization())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation failed"))
                .andExpect(jsonPath("$.details[0]").value("applyUrl: must start with http:// or https://"));
    }

    @Test
    void aTamperedTokenIsRejected() throws Exception {
        String student = studentAuthorization("student@example.com");
        mockMvc.perform(get("/api/me").header(HttpHeaders.AUTHORIZATION, student + "x"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void aTokenOfADeletedAccountIsRejected() throws Exception {
        String student = studentAuthorization("student@example.com");
        userRepository.delete(userRepository.findByEmail("student@example.com").orElseThrow());

        mockMvc.perform(get("/api/me").header(HttpHeaders.AUTHORIZATION, student))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void corsAllowsOnlyTheConfiguredOrigin() throws Exception {
        mockMvc.perform(options("/api/vacancies")
                        .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"));
        mockMvc.perform(options("/api/vacancies")
                        .header(HttpHeaders.ORIGIN, "http://evil.example")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
                .andExpect(status().isForbidden());
    }
}
