package kz.internhub;

import kz.internhub.config.VacancySeeder;
import kz.internhub.dto.VacancyResponse;
import kz.internhub.model.Major;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.test.context.TestPropertySource;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@TestPropertySource(properties = "app.seed.enabled=true")
class SeedDataTest extends IntegrationTest {

    @Autowired
    private VacancySeeder seeder;

    @Test
    void seedsEightSampleVacanciesOnlyWhenThereAreNone() throws Exception {
        seeder.run(new DefaultApplicationArguments());
        seeder.run(new DefaultApplicationArguments());

        List<VacancyResponse> vacancies = vacancyService.search(null, false, false);
        assertThat(vacancies).hasSize(8);
        assertThat(vacancies).extracting(VacancyResponse::major).contains(Major.values());
        assertThat(vacancies).allSatisfy(vacancy -> {
            assertThat(vacancy.location()).isIn("Almaty", "Remote");
            assertThat(vacancy.deadline()).isBetween(LocalDate.of(2026, 12, 1), LocalDate.of(2027, 1, 31));
            assertThat(vacancy.applyUrl()).startsWith("https://example.com/");
        });
    }
}
