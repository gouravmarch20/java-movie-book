package com.movie.book.service;

import com.movie.book.dto.MovieRequest;
import com.movie.book.dto.MovieResponse;
import com.movie.book.entity.Movie;
import com.movie.book.repository.MovieRepository;
import com.movie.book.repository.ShowRepository;   // ← add
import com.movie.book.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MovieService {
    private final MovieRepository movieRepository;
    private final ShowRepository showRepository;

    public MovieService(MovieRepository movieRepository ,  ShowRepository showRepository) {
        this.movieRepository = movieRepository;
        this.showRepository = showRepository;
    }

    public List<MovieResponse> findAll(String city) {
        List<Movie> movies = (city == null || city.isBlank()) ? movieRepository.findByActiveTrue()
                : movieRepository.findActiveByCity(city);
        return movies.stream().map(MovieResponse::from).toList();
    }

    // get one movie by id
    public MovieResponse findById(Long id, String city) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id: " + id));
        return MovieResponse.from(movie, showRepository.findLanguagesByMovie(id, city));
    }

    // create
    public MovieResponse create(MovieRequest request) {
        Movie saved = movieRepository.save(new Movie(null, request.title(), request.language(), request.genre(),
                request.durationMinutes(),
                request.certificate(),
                request.description(),
                request.posterUrl(),
                request.trailerUrl(), true));

        return MovieResponse.from(saved);
    }
}
