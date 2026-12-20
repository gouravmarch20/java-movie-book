package com.movie.book.dto;

import com.movie.book.enums.BookingAction;
import jakarta.validation.constraints.NotNull;

public record UpdateBookingRequest(

        @NotNull(message = "Customer ID is required")
        Long customerId,

        @NotNull(message = "Action is required")
        BookingAction action
) {}
