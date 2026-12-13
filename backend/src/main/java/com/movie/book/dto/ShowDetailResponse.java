package com.movie.book.dto;

import com.movie.book.entity.Show;
import com.movie.book.entity.ShowSeat;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record ShowDetailResponse(
        Long id,
        String movieTitle,
        String theatreName,
        String city,
        LocalDateTime startsAt,
        LocalDateTime endsAt,
        BigDecimal ticketPrice,
        Integer totalSeats,
        Integer availableSeats,
        List<SeatResponse> seats, String language) {

    public static ShowDetailResponse from(Show show, List<ShowSeat> seats) {
        return new ShowDetailResponse(
                show.getId(),
                show.getMovie().getTitle(),
                show.getTheatre().getName(),
                show.getTheatre().getCity(),
                show.getStartsAt(),
                show.getEndsAt(),
                show.getTicketPrice(),
                show.getTotalSeats(),
                show.getAvailableSeats(),
                seats.stream().map(SeatResponse::from).toList(), show.getLanguage());
    }
}
