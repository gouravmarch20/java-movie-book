package com.movie.book.repository;

import com.movie.book.entity.Booking;
import com.movie.book.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    // ownership check on PATCH — loads everything in one join
    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.show s
            JOIN FETCH s.movie
            JOIN FETCH s.theatre
            JOIN FETCH b.customer
            WHERE b.id = :id AND b.customer.id = :customerId
            """)
    Optional<Booking> findByIdAndCustomerIdWithDetails(
            @Param("id") Long id,
            @Param("customerId") Long customerId);

    // GET /bookings/{id} — single booking with all details
    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.show s
            JOIN FETCH s.movie
            JOIN FETCH s.theatre
            JOIN FETCH b.customer
            WHERE b.id = :id
            """)
    Optional<Booking> findByIdWithDetails(@Param("id") Long id);

    // GET /customers/{id}/bookings — history, one query instead of N+1
    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.show s
            JOIN FETCH s.movie
            JOIN FETCH s.theatre
            WHERE b.customer.id = :customerId
            ORDER BY b.bookedAt DESC
            """)
    List<Booking> findByCustomerIdWithDetails(@Param("customerId") Long customerId);

    // expiry job — PENDING bookings past their expiry time
    List<Booking> findByStatusAndExpiresAtBefore(BookingStatus status, LocalDateTime now);

    // expiry job step 1 — fetch stale booking IDs + their show IDs for seat release
    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.show
            WHERE b.status = :status AND b.expiresAt < :now
            """)
    List<Booking> findStaleWithShow(@Param("status") BookingStatus status,
                                    @Param("now") LocalDateTime now);

    // expiry job step 2 — bulk expire all stale bookings in one UPDATE
    @Modifying
    @Query("""
            UPDATE Booking b SET b.status = com.movie.book.enums.BookingStatus.EXPIRED
            WHERE b.status = com.movie.book.enums.BookingStatus.PENDING
            AND b.expiresAt < :now
            """)
    int bulkExpire(@Param("now") LocalDateTime now);
}
