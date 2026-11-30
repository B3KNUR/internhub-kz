package kz.internhub.controller;

import kz.internhub.dto.VacancyResponse;
import kz.internhub.model.Major;
import kz.internhub.service.VacancyService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/vacancies")
public class VacancyController {

    private final VacancyService vacancyService;

    public VacancyController(VacancyService vacancyService) {
        this.vacancyService = vacancyService;
    }

    @GetMapping
    public List<VacancyResponse> search(
            @RequestParam(required = false) Major major,
            @RequestParam(defaultValue = "false") boolean noExperience,
            @RequestParam(defaultValue = "false") boolean verifiedOnly) {
        return vacancyService.search(major, noExperience, verifiedOnly);
    }

    @GetMapping("/{id}")
    public VacancyResponse get(@PathVariable Long id) {
        return vacancyService.get(id);
    }
}
