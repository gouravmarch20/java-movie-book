package com.movie.book.repository;

import com.movie.book.entity.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ShowRepository extends JpaRepository<Show, Long>, JpaSpecificationExecutor<Show> {
        @Query("""
                        SELECT DISTINCT s.language FROM Show s
                        WHERE s.movie.id = :movieId
                          AND s.active = true
                          AND (:city IS NULL OR LOWER(s.theatre.city) = LOWER(:city))
                        """)
        List<String> findLanguagesByMovie(@Param("movieId") Long movieId,
                        @Param("city") String city);

        @Query("""
                        SELECT DISTINCT s.theatre.city FROM Show s
                        WHERE s.active = true
                        """)
        List<String> findDistinctActiveCities();

        // @Query("""
        // SELECT s FROM Show s
        // JOIN s.theatre t
        // WHERE LOWER(t.city) = LOWER(:city)
        // AND CAST(s.startsAt AS date) = :date
        // AND s.active = true
        // """)
        // List<Show> findByCityAndDate(@Param("city") String city, @Param("date")
        // LocalDate date);
}
