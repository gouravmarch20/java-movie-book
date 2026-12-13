package com.movie.book.controller;

import com.movie.book.dto.TheatreRequest;
import com.movie.book.dto.TheatreResponse;
import com.movie.book.service.TheatreService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/theatres")
@RequiredArgsConstructor
public class TheatreController {
    private final TheatreService theatreService;

    @GetMapping
    public List<TheatreResponse> getAll(@RequestParam(required = false) String city) {
        return theatreService.findAll(city);
    }
    @GetMapping("/cities")
    public List<String> cities() {
        return theatreService.cities();
    }
    @GetMapping("/{id}")
    public TheatreResponse getById(@PathVariable Long id) {
        return theatreService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TheatreResponse create(@Valid @RequestBody TheatreRequest request) {
        return theatreService.create(request);
    }
}
