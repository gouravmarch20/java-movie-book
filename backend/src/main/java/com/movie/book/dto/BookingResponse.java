package com.movie.book.dto;

import com.movie.book.entity.Booking;
import com.movie.book.enums.BookingStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record BookingResponse(

        Long id,
        Long showId,
        String movieTitle,
        String theatreName,
        String city,

        Long customerId,
        String customerName,

        List<String> seatLabels,
        BigDecimal totalAmount,

        BookingStatus status,
        LocalDateTime bookedAt,
        LocalDateTime confirmedAt,
        LocalDateTime expiresAt
) {
    public static BookingResponse from(Booking booking) {
        return new BookingResponse(
                booking.getId(),
                booking.getShow().getId(),
                booking.getShow().getMovie().getTitle(),
                booking.getShow().getTheatre().getName(),
                booking.getShow().getTheatre().getCity(),
                booking.getCustomer().getId(),
                booking.getCustomer().getName(),
                booking.getSeatLabels(),
                booking.getTotalAmount(),
                booking.getStatus(),
                booking.getBookedAt(),
                booking.getConfirmedAt(),
                booking.getExpiresAt()
        );
    }
}
