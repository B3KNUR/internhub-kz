package kz.internhub.repository;

import jakarta.persistence.criteria.Predicate;
import kz.internhub.model.Major;
import kz.internhub.model.Vacancy;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class VacancySpecifications {

    private VacancySpecifications() {
    }

    /** Combines the optional public filters. A null major or a false flag means "do not filter". */
    public static Specification<Vacancy> matching(Major major, boolean noExperience, boolean verifiedOnly) {
        return (vacancy, query, builder) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (major != null) {
                predicates.add(builder.equal(vacancy.get("major"), major));
            }
            if (noExperience) {
                predicates.add(builder.isFalse(vacancy.get("experienceRequired")));
            }
            if (verifiedOnly) {
                predicates.add(builder.isTrue(vacancy.get("verified")));
            }
            return builder.and(predicates.toArray(Predicate[]::new));
        };
    }
}
