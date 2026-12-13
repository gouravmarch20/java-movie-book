package com.movie.book.service;

import org.springframework.stereotype.Service;

import com.movie.book.dto.TheatreRequest;
import com.movie.book.dto.TheatreResponse;
import com.movie.book.entity.Theatre;
import com.movie.book.repository.TheatreRepository;
import com.movie.book.repository.ShowRepository;

import lombok.RequiredArgsConstructor;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TheatreService {
    private final TheatreRepository theatreRepository;
    private final ShowRepository showRepository;

    public List<TheatreResponse> findAll(String city) {
        List<Theatre> theatres = (city != null && !city.isBlank())
                ? theatreRepository.findByCityIgnoreCaseOrderByName(city)
                : theatreRepository.findAll();

        return theatres.stream()
                .map(TheatreResponse::from)
                .toList();
    }

    public List<String> cities() {
        return showRepository.findDistinctActiveCities()
                .stream()
                .sorted(String::compareToIgnoreCase)
                .toList();
    }

    public TheatreResponse findById(Long id) {
        Theatre theatre = theatreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Theatre not found with id: " + id));
        return TheatreResponse.from(theatre);
    }

    public TheatreResponse create(TheatreRequest request) {
        Theatre theatre = new Theatre(null, request.name(), request.city(), request.address());
        Theatre saved = theatreRepository.save(theatre);
        return TheatreResponse.from(saved);
    }

}
