package kz.internhub;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;
import kz.internhub.config.AppProperties;
import kz.internhub.dto.VacancyRequest;
import kz.internhub.model.Major;
import kz.internhub.model.Role;
import kz.internhub.repository.SavedVacancyRepository;
import kz.internhub.repository.UserRepository;
import kz.internhub.repository.VacancyRepository;
import kz.internhub.service.VacancyService;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.LocalDate;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Shared setup: a full application on H2, emptied before each test except for the admin account. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
abstract class IntegrationTest {

    protected static final String STUDENT_PASSWORD = "student-password";

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    @Autowired
    protected VacancyService vacancyService;

    @Autowired
    protected VacancyRepository vacancyRepository;

    @Autowired
    protected SavedVacancyRepository savedVacancyRepository;

    @Autowired
    protected UserRepository userRepository;

    @Autowired
    protected AppProperties properties;

    @BeforeEach
    void cleanDatabase() {
        savedVacancyRepository.deleteAll();
        vacancyRepository.deleteAll();
        userRepository.deleteAll(userRepository.findAll().stream()
                .filter(user -> user.getRole() == Role.STUDENT)
                .toList());
    }

    protected ResultActions postJson(String url, Object body) throws Exception {
        return mockMvc.perform(post(url)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)));
    }

    protected Map<String, Object> registration(String email) {
        return Map.of(
                "fullName", "Test Student",
                "email", email,
                "password", STUDENT_PASSWORD,
                "major", Major.LAW);
    }

    /** Registers a new student and returns the value for the Authorization header. */
    protected String studentAuthorization(String email) throws Exception {
        String response = postJson("/api/auth/register", registration(email))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return bearer(response);
    }

    protected String adminAuthorization() throws Exception {
        String response = postJson("/api/auth/login", Map.of(
                "email", properties.admin().email(),
                "password", properties.admin().password()))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return bearer(response);
    }

    protected Long createVacancy(String title, Major major, boolean experienceRequired, boolean verified) {
        return vacancyService.create(vacancyRequest(title, major, experienceRequired, verified)).id();
    }

    protected VacancyRequest vacancyRequest(String title, Major major, boolean experienceRequired, boolean verified) {
        return new VacancyRequest(title, major, "Law firm, Almaty", "Almaty", "Description", "Requirements",
                experienceRequired, verified, "Unpaid", LocalDate.of(2026, 12, 31),
                "https://example.com/vacancies/test");
    }

    private static String bearer(String authResponse) {
        return "Bearer " + JsonPath.<String>read(authResponse, "$.token");
    }
}
