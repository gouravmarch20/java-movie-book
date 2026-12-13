package com.movie.book.entity;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import jakarta.persistence.*;

@Entity
@Table(name = "theatres")
@Getter
@Setter
@NoArgsConstructor 
@AllArgsConstructor
public class Theatre {
        @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
        @Column(nullable = false)

    private  String name ; 
        @Column(nullable = false)

    private  String city ;
    private String address;

}
