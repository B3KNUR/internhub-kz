package kz.internhub.repository;

import kz.internhub.model.SavedVacancy;
import kz.internhub.model.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SavedVacancyRepository extends JpaRepository<SavedVacancy, Long> {

    @EntityGraph(attributePaths = "vacancy")
    List<SavedVacancy> findByUserOrderBySavedAtDescIdDesc(User user);

    boolean existsByUserIdAndVacancyId(Long userId, Long vacancyId);

    @Modifying
    @Query("delete from SavedVacancy s where s.user.id = :userId and s.vacancy.id = :vacancyId")
    void deleteByUserIdAndVacancyId(@Param("userId") Long userId, @Param("vacancyId") Long vacancyId);

    @Modifying
    @Query("delete from SavedVacancy s where s.vacancy.id = :vacancyId")
    void deleteByVacancyId(@Param("vacancyId") Long vacancyId);
}
