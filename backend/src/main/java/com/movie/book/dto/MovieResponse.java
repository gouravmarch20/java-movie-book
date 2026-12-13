package com.movie.book.dto;
// package com.movie.book.entity.Movie;

import com.movie.book.entity.Movie;
// import com.movie.book.repository.ShowRepository;   // ← add
import java.util.List;

public record MovieResponse(
        Long id,
        String title,
        String language,
        String genre,
        Integer durationMinutes,
        String certificate,
        String description,
        String posterUrl,
        String trailerUrl,
        List<String> languages) {

    public static MovieResponse from(Movie movie) {
        return from(movie, List.of());
    }

    public static MovieResponse from(Movie movie, List<String> languages) {
        return new MovieResponse(
                movie.getId(),
                movie.getTitle(),
                movie.getLanguage(),
                movie.getGenre(),
                movie.getDurationMinutes(),
                movie.getCertificate(),
                movie.getDescription(),
                movie.getPosterUrl(),
                movie.getTrailerUrl(),
                languages);
    }
}
