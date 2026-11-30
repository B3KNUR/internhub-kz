package kz.internhub.controller;

import jakarta.validation.Valid;
import kz.internhub.dto.VacancyRequest;
import kz.internhub.dto.VacancyResponse;
import kz.internhub.service.VacancyService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/vacancies")
public class AdminVacancyController {

    private final VacancyService vacancyService;

    public AdminVacancyController(VacancyService vacancyService) {
        this.vacancyService = vacancyService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VacancyResponse create(@Valid @RequestBody VacancyRequest request) {
        return vacancyService.create(request);
    }

    @PutMapping("/{id}")
    public VacancyResponse update(@PathVariable Long id, @Valid @RequestBody VacancyRequest request) {
        return vacancyService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        vacancyService.delete(id);
    }
}
