package kz.internhub.config;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import kz.internhub.dto.VacancyRequest;
import kz.internhub.service.VacancyService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;

/** Loads the sample vacancies when the database has none. */
@Component
@ConditionalOnProperty(prefix = "app.seed", name = "enabled", havingValue = "true")
public class VacancySeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(VacancySeeder.class);

    private final VacancyService vacancyService;
    private final ObjectMapper objectMapper;
    private final AppProperties properties;

    public VacancySeeder(VacancyService vacancyService, ObjectMapper objectMapper, AppProperties properties) {
        this.vacancyService = vacancyService;
        this.objectMapper = objectMapper;
        this.properties = properties;
    }

    @Override
    public void run(ApplicationArguments args) throws IOException {
        if (vacancyService.hasVacancies()) {
            return;
        }
        try (InputStream input = properties.seed().location().getInputStream()) {
            List<VacancyRequest> vacancies = objectMapper.readValue(input, new TypeReference<>() {
            });
            vacancyService.createAll(vacancies);
            log.info("Seeded {} sample vacancies", vacancies.size());
        }
    }
}
