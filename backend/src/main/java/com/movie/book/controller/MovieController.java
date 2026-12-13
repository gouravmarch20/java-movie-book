package com.movie.book.controller;

import com.movie.book.dto.MovieRequest;
import com.movie.book.dto.MovieResponse;
import com.movie.book.service.MovieService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/movies")
public class MovieController {
    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping
    public List<MovieResponse> getAll(@RequestParam(required = false) String city) {
        return movieService.findAll(city);
    }

    @GetMapping("/{id}")
    public MovieResponse getById(@PathVariable Long id, @RequestParam(required = false) String city) {
        return movieService.findById(id , city);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MovieResponse create(@Valid @RequestBody MovieRequest request) {

        return movieService.create(request);
    }

}
