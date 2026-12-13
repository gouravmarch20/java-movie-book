package com.movie.book.specification;

import com.movie.book.entity.Show;
import com.movie.book.entity.Movie;
import com.movie.book.entity.Theatre;
import jakarta.persistence.criteria.Join;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public class ShowSpecification {
    public static Specification<Show> hasMovieId(Long movieId) {
        return (root, query, criteriaBuilder) -> {
            if (movieId == null)
                return null;
            Join<Show, Movie> movieJoin = root.join("movie");
            return criteriaBuilder.equal(movieJoin.get("id"), movieId);
        };
    }

    public static Specification<Show> hasCity(String city) {
        return (root, query, criteriaBuilder) -> {
            if (city == null || city.isBlank()) {
                return null;
            }
            Join<Show, Theatre> theatreJoin = root.join("theatre");
            return criteriaBuilder.equal(theatreJoin.get("city"), city);
        };
    }

    /**
     * Specification to filter shows by exact date
     */
    public static Specification<Show> hasDate(LocalDate date) {
        return (root, query, criteriaBuilder) -> {
            if (date == null) {
                return null;
            }
            return criteriaBuilder.equal(
                    criteriaBuilder.function("DATE", LocalDate.class, root.get("startsAt")),
                    date);
        };
    }

    /**
     * Specification to filter only active shows
     */
    public static Specification<Show> isActive() {
        return (root, query, criteriaBuilder) -> criteriaBuilder.equal(root.get("active"), true);
    }
    public static Specification<Show> hasLanguage(String language) {
    return (root, query, criteriaBuilder) -> {
        if (language == null || language.isBlank()) {
            return null;
        }
        return criteriaBuilder.equal(
                criteriaBuilder.lower(root.get("language")),
                language.toLowerCase());
    };
}

}
