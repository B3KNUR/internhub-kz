package kz.internhub.service;

import kz.internhub.dto.VacancyRequest;
import kz.internhub.dto.VacancyResponse;
import kz.internhub.exception.NotFoundException;
import kz.internhub.model.Major;
import kz.internhub.model.Vacancy;
import kz.internhub.repository.SavedVacancyRepository;
import kz.internhub.repository.VacancyRepository;
import kz.internhub.repository.VacancySpecifications;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class VacancyService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt", "id");

    private final VacancyRepository vacancyRepository;
    private final SavedVacancyRepository savedVacancyRepository;

    public VacancyService(VacancyRepository vacancyRepository, SavedVacancyRepository savedVacancyRepository) {
        this.vacancyRepository = vacancyRepository;
        this.savedVacancyRepository = savedVacancyRepository;
    }

    public List<VacancyResponse> search(Major major, boolean noExperience, boolean verifiedOnly) {
        return vacancyRepository
                .findAll(VacancySpecifications.matching(major, noExperience, verifiedOnly), NEWEST_FIRST)
                .stream()
                .map(VacancyResponse::from)
                .toList();
    }

    public VacancyResponse get(Long id) {
        return VacancyResponse.from(getEntity(id));
    }

    public Vacancy getEntity(Long id) {
        return vacancyRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Vacancy not found"));
    }

    public boolean hasVacancies() {
        return vacancyRepository.count() > 0;
    }

    @Transactional
    public VacancyResponse create(VacancyRequest request) {
        Vacancy vacancy = new Vacancy();
        apply(request, vacancy);
        return VacancyResponse.from(vacancyRepository.save(vacancy));
    }

    @Transactional
    public void createAll(List<VacancyRequest> requests) {
        requests.forEach(this::create);
    }

    @Transactional
    public VacancyResponse update(Long id, VacancyRequest request) {
        Vacancy vacancy = getEntity(id);
        apply(request, vacancy);
        return VacancyResponse.from(vacancy);
    }

    @Transactional
    public void delete(Long id) {
        Vacancy vacancy = getEntity(id);
        savedVacancyRepository.deleteByVacancyId(id);
        vacancyRepository.delete(vacancy);
    }

    private void apply(VacancyRequest request, Vacancy vacancy) {
        vacancy.setTitle(request.title().strip());
        vacancy.setMajor(request.major());
        vacancy.setEmployer(request.employer().strip());
        vacancy.setLocation(request.location().strip());
        vacancy.setDescription(request.description().strip());
        vacancy.setRequirements(request.requirements().strip());
        vacancy.setExperienceRequired(request.experienceRequired());
        vacancy.setVerified(request.verified());
        vacancy.setPay(request.pay().strip());
        vacancy.setDeadline(request.deadline());
        vacancy.setApplyUrl(request.applyUrl());
    }
}
