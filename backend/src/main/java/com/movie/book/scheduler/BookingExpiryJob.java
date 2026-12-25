package com.movie.book.scheduler;

import com.movie.book.entity.Booking;
import com.movie.book.entity.ShowSeat;
import com.movie.book.enums.BookingStatus;
import com.movie.book.repository.BookingRepository;
import com.movie.book.repository.ShowSeatRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
public class BookingExpiryJob {

    private final BookingRepository  bookingRepository;
    private final ShowSeatRepository showSeatRepository;

    @Scheduled(fixedDelay = 60_000)
    @Transactional
    public void expireStaleBookings() {

        LocalDateTime now = LocalDateTime.now();

        // step 1 — load stale bookings with their show + seat labels
        List<Booking> stale = bookingRepository
                .findStaleWithShow(BookingStatus.PENDING, now);

        if (stale.isEmpty()) return;

        log.info("Expiry job found {} stale booking(s)", stale.size());

        // step 2 — collect all seat labels per show and release in bulk
        stale.stream()
                .collect(Collectors.groupingBy(
                        b -> b.getShow().getId(),           // group by showId
                        Collectors.flatMapping(
                                b -> b.getSeatLabels().stream(),
                                Collectors.toList()
                        )
                ))
                .forEach((showId, labels) -> {
                    // one findForUpdate call per show — not per booking
                    List<ShowSeat> seats = showSeatRepository.findForUpdate(showId, labels);
                    seats.forEach(s -> s.setReserved(false));
                    log.info("Released {} seat(s) for show id={}", seats.size(), showId);
                });

        // step 3 — restore availableSeats per show (dirty check handles UPDATE)
        stale.stream()
                .collect(Collectors.groupingBy(
                        b -> b.getShow().getId(),
                        Collectors.summingInt(b -> b.getSeatLabels().size())
                ))
                .forEach((showId, count) ->
                        stale.stream()
                                .filter(b -> b.getShow().getId().equals(showId))
                                .findFirst()
                                .ifPresent(b -> b.getShow().setAvailableSeats(
                                        b.getShow().getAvailableSeats() + count))
                );

        // step 4 — bulk UPDATE bookings status in one query
        int expired = bookingRepository.bulkExpire(BookingStatus.EXPIRED, BookingStatus.PENDING, now);

        log.info("Expiry job completed — {} booking(s) marked EXPIRED", expired);
    }
}
