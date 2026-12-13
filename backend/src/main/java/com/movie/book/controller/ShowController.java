package com.movie.book.controller;

import com.movie.book.dto.ShowDetailResponse;
import com.movie.book.dto.ShowRequest;
import com.movie.book.dto.ShowSummaryResponse;
import com.movie.book.service.ShowService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/shows")
@RequiredArgsConstructor
public class ShowController {

    private final ShowService showService;

    @GetMapping
    public List<ShowSummaryResponse> getAll(
            @RequestParam(required = false) Long movieId,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String language) {
        return showService.findAll(movieId, city, date , language);
    }

    @GetMapping("/{id}")
    public ShowDetailResponse getById(@PathVariable Long id) {
        return showService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ShowSummaryResponse create(@Valid @RequestBody ShowRequest request) {
        return showService.create(request);
    }
}
