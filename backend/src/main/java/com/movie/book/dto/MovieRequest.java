package com.movie.book.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record MovieRequest(
        @NotBlank(message = "Title is required") String title,
        @NotBlank(message = "Language is required ") String language,
        @NotBlank(message = "Genre is required") String genre,
        @NotNull(message = "Duration is required") @Positive(message = "Duration must be positive") Integer durationMinutes,

        @NotBlank(message = "Certificate is required") String certificate,

        String description,
        String posterUrl,
        String trailerUrl) {
} 