package com.movie.book.service;

import com.movie.book.dto.ShowDetailResponse;
import com.movie.book.dto.ShowRequest;
import com.movie.book.dto.ShowSummaryResponse;
import com.movie.book.entity.Movie;
import com.movie.book.entity.Show;
import com.movie.book.entity.ShowSeat;
import com.movie.book.entity.Theatre;
import com.movie.book.exception.ResourceNotFoundException;
import com.movie.book.repository.MovieRepository;
import com.movie.book.repository.ShowRepository;
import com.movie.book.repository.ShowSeatRepository;
import com.movie.book.repository.TheatreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.movie.book.specification.ShowSpecification;
import org.springframework.data.jpa.domain.Specification;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ShowService {

    private final ShowRepository showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final MovieRepository movieRepository;
    private final TheatreRepository theatreRepository;

    // ------------------------------------------------------------------ POST
    @Transactional
    public ShowSummaryResponse create(ShowRequest request) {
        Movie movie = movieRepository.findById(request.movieId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Movie not found with id: " + request.movieId()));

        Theatre theatre = theatreRepository.findById(request.theatreId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Theatre not found with id: " + request.theatreId()));

        int totalSeats = request.seatRows() * request.seatsPerRow();

        Show show = new Show();
        show.setMovie(movie);
        show.setTheatre(theatre);
        show.setStartsAt(request.startsAt());
        show.setEndsAt(request.endsAt());
        show.setTicketPrice(request.ticketPrice());
        show.setSeatRows(request.seatRows());
        show.setSeatsPerRow(request.seatsPerRow());
        show.setTotalSeats(totalSeats);
        show.setAvailableSeats(totalSeats);
        show.setActive(true);
        show.setLanguage(
                request.language() != null && !request.language().isBlank()
                        ? request.language()
                        : movie.getLanguage());

        Show saved = showRepository.save(show);

        // Auto-generate seats: A1..A10, B1..B10, ...
        List<ShowSeat> seats = new ArrayList<>(totalSeats);
        for (int row = 0; row < request.seatRows(); row++) {
            char rowLetter = (char) ('A' + row);
            for (int col = 1; col <= request.seatsPerRow(); col++) {
                ShowSeat seat = new ShowSeat();
                seat.setShow(saved);
                seat.setLabel(rowLetter + String.valueOf(col));
                seat.setReserved(false);
                seats.add(seat);
            }
        }
        showSeatRepository.saveAll(seats);

        return ShowSummaryResponse.from(saved);
    }

    // ------------------------------------------------------------------ GET list
    @Transactional(readOnly = true)
    public List<ShowSummaryResponse> findAll(Long movieId, String city, LocalDate date, String language) {
        Specification<Show> spec = ShowSpecification.isActive();
        // Add movieId filter if provided
        if (movieId != null) {
            spec = spec.and(ShowSpecification.hasMovieId(movieId));
        }

        // Add city filter if provided
        if (city != null && !city.isBlank()) {
            spec = spec.and(ShowSpecification.hasCity(city));
        }

        // Add date filter if provided
        if (date != null) {
            spec = spec.and(ShowSpecification.hasDate(date));
        }
        if (language != null && !language.isBlank())
            spec = spec.and(ShowSpecification.hasLanguage(language));

        List<Show> shows = showRepository.findAll(spec);

        return shows.stream()
                .map(ShowSummaryResponse::from)
                .toList();
    }

    // ------------------------------------------------------------------ GET by id
    public ShowDetailResponse findById(Long id) {
        Show show = showRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Show not found with id: " + id));

        List<ShowSeat> seats = showSeatRepository.findByShowIdOrderByIdAsc(id);

        return ShowDetailResponse.from(show, seats);
    }
}
