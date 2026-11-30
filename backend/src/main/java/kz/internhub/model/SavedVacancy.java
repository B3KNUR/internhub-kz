package kz.internhub.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;

@Entity
@Table(name = "saved_vacancies",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "vacancy_id"}))
public class SavedVacancy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vacancy_id", nullable = false)
    private Vacancy vacancy;

    @Column(nullable = false, updatable = false)
    private Instant savedAt;

    protected SavedVacancy() {
    }

    public SavedVacancy(User user, Vacancy vacancy) {
        this.user = user;
        this.vacancy = vacancy;
    }

    @PrePersist
    void onCreate() {
        savedAt = Instant.now();
    }

    public Vacancy getVacancy() {
        return vacancy;
    }

    public Instant getSavedAt() {
        return savedAt;
    }
}
