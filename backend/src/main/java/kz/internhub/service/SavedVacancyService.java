package kz.internhub.service;

import kz.internhub.dto.VacancyResponse;
import kz.internhub.model.SavedVacancy;
import kz.internhub.model.User;
import kz.internhub.model.Vacancy;
import kz.internhub.repository.SavedVacancyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class SavedVacancyService {

    private final SavedVacancyRepository savedVacancyRepository;
    private final VacancyService vacancyService;
    private final UserService userService;

    public SavedVacancyService(SavedVacancyRepository savedVacancyRepository,
                               VacancyService vacancyService,
                               UserService userService) {
        this.savedVacancyRepository = savedVacancyRepository;
        this.vacancyService = vacancyService;
        this.userService = userService;
    }

    /** The student's saved vacancies, most recently saved first. */
    public List<VacancyResponse> list(String email) {
        User user = userService.getAuthenticatedUser(email);
        return savedVacancyRepository.findByUserOrderBySavedAtDescIdDesc(user).stream()
                .map(saved -> VacancyResponse.from(saved.getVacancy()))
                .toList();
    }

    /** Saving an already saved vacancy does nothing. */
    @Transactional
    public void save(String email, Long vacancyId) {
        User user = userService.getAuthenticatedUser(email);
        Vacancy vacancy = vacancyService.getEntity(vacancyId);
        if (!savedVacancyRepository.existsByUserIdAndVacancyId(user.getId(), vacancyId)) {
            savedVacancyRepository.save(new SavedVacancy(user, vacancy));
        }
    }

    /** Removing a vacancy that is not saved does nothing. */
    @Transactional
    public void remove(String email, Long vacancyId) {
        User user = userService.getAuthenticatedUser(email);
        savedVacancyRepository.deleteByUserIdAndVacancyId(user.getId(), vacancyId);
    }
}
