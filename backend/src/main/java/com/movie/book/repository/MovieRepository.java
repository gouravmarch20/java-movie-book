package com.movie.book.repository;

import com.movie.book.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {
    List<Movie> findByActiveTrue();

    @Query("""
            SELECT DISTINCT s.movie FROM Show s
            WHERE s.active = true
              AND LOWER(s.theatre.city) = LOWER(:city)
            """)
    List<Movie> findActiveByCity(@Param("city") String city);

}
