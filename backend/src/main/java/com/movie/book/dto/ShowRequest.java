package com.movie.book.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import jakarta.validation.constraints.NotBlank;

public record ShowRequest(
                @NotNull(message = "Movie id is required") Long movieId,
                @NotNull(message = "Theatre id is required") Long theatreId,
                @NotNull(message = "Start time is required") LocalDateTime startsAt,
                @NotNull(message = "End time is required") LocalDateTime endsAt,
                @NotNull(message = "Ticket price is required") BigDecimal ticketPrice,
                @NotNull(message = "Seat rows are required") @Min(value = 1, message = "At least 1 seat row") Integer seatRows,
                @NotNull(message = "Seats per row are required") @Min(value = 1, message = "At least 1 seat per row") Integer seatsPerRow,
                @NotBlank(message = "Language is required") String language) {

}
