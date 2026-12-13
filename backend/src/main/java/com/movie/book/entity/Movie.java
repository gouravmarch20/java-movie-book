package com.movie.book.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "movies")
@Getter
@Setter
@AllArgsConstructor 
@NoArgsConstructor 
public class Movie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column (nullable = false , unique = true)
    private String title;
    private String language;
    private String genre;
    private Integer durationMinutes;

    private String certificate;
    private String description;
    private String posterUrl;
    private String trailerUrl;

    @Column (nullable = false)
    private Boolean active = true;
}
