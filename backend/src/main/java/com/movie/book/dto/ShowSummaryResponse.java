package com.movie.book.dto;

import com.movie.book.entity.Show;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ShowSummaryResponse(
        Long id,
        String movieTitle,
        String theatreName,
        String city,
        LocalDateTime startsAt,
        LocalDateTime endsAt,
        BigDecimal ticketPrice,
        Integer availableSeats, String language) {

    public static ShowSummaryResponse from(Show show) {
        return new ShowSummaryResponse(
                show.getId(),
                show.getMovie().getTitle(),
                show.getTheatre().getName(),
                show.getTheatre().getCity(),
                show.getStartsAt(),
                show.getEndsAt(),
                show.getTicketPrice(),
                show.getAvailableSeats(), show.getLanguage());
    }
}
