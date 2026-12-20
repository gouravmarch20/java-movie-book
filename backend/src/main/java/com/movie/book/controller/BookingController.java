package com.movie.book.controller;

import com.movie.book.dto.BookingResponse;
import com.movie.book.dto.CreateBookingRequest;
import com.movie.book.dto.UpdateBookingRequest;
import com.movie.book.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    // POST /api/v1/bookings/shows/{showId} — create booking → PENDING
    @PostMapping("/shows/{showId}")
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse book(
            @PathVariable Long showId,
            @Valid @RequestBody CreateBookingRequest request) {
        return bookingService.book(showId, request);
    }

    // PATCH /api/v1/bookings/{id} — confirm or cancel
    @PatchMapping("/{id}")
    public BookingResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateBookingRequest request) {
        return bookingService.updateStatus(id, request);
    }

    // GET /api/v1/bookings/{id} — get booking detail
    @GetMapping("/{id}")
    public BookingResponse findById(@PathVariable Long id) {
        return bookingService.findById(id);
    }
}
