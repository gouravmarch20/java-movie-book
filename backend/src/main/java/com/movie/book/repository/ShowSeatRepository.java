package com.movie.book.repository;

import com.movie.book.entity.ShowSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.List;

@Repository
public interface ShowSeatRepository extends JpaRepository<ShowSeat, Long> {

    List<ShowSeat> findByShowIdOrderByIdAsc(Long showId);

    // booking/cancel — locks rows so no two transactions reserve same seat
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from ShowSeat s where s.show.id = :showId and s.label in :labels")
    List<ShowSeat> findForUpdate(@Param("showId") Long showId, @Param("labels") List<String> labels);

}
