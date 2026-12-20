package com.movie.book.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CreateBookingRequest(

        @NotNull(message = "Customer ID is required")
        Long customerId,

        @NotEmpty(message = "At least one seat must be selected")
        @Size(max = 8, message = "Cannot book more than 8 seats at once")
        List<@NotNull String> seatLabels
) {}
