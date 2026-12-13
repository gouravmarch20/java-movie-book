package com.movie.book.dto;

import jakarta.validation.constraints.NotBlank;

public record TheatreRequest(
        @NotBlank(message = "Name is required") String name,
        @NotBlank(message = "City is required") String city,
        String address) {
}
