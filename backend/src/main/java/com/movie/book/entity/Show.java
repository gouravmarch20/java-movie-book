package com.movie.book.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "shows")
@Getter
@Setter
@NoArgsConstructor
// @AllArgsConstructor
public class Show {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "movie_id", nullable = false)
    private Movie movie;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "theatre_id", nullable = false)
    private Theatre theatre;
    private LocalDateTime startsAt;
    private LocalDateTime endsAt;

    private BigDecimal ticketPrice;
    private Integer seatRows;
    private Integer seatsPerRow;
    private Integer totalSeats;
    private Integer availableSeats;
    @Column(nullable = false)
    private Boolean active = true;
    @Column(nullable = false)
    private String language;
    @Version
    private Long version;

}
