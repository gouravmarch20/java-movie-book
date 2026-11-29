package com.movie.book.repository;

import com.movie.book.entity.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ShowRepository extends JpaRepository<Show, Long> {

    @Query("""
            SELECT s FROM Show s
            JOIN s.theatre t
            WHERE LOWER(t.city) = LOWER(:city)
              AND CAST(s.startsAt AS date) = :date
              AND s.active = true
            """)
    List<Show> findByCityAndDate(@Param("city") String city, @Param("date") LocalDate date);
}
