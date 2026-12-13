package com.movie.book.service;
import com.movie.book.dto.MovieRequest;
import com.movie.book.dto.MovieResponse;
import com.movie.book.entity.Movie;
import com.movie.book.repository.MovieRepository;
import org.springframework.stereotype.Service;
import java.util.List;
@Service 
public class MovieService {
    private final MovieRepository movieRepository;
     public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }
    public List<MovieResponse> findAll(){
        return movieRepository.findByActiveTrue().stream().map(MovieResponse::from ).toList();
    }

    
    // get one movie by id 
    public MovieResponse findById(Long id){
        Movie movie = movieRepository.findById(id).orElseThrow(()->new RuntimeException("Movie not found with id: " + id));
        return MovieResponse.from(movie);
    }


    // create 
    public MovieResponse create(MovieRequest request){
        Movie saved = movieRepository.save(new Movie(null , request.title() , request.language() ,   request.genre(),
        request.durationMinutes(),
        request.certificate(),
        request.description(),
        request.posterUrl(),
        request.trailerUrl(),true ));


        return MovieResponse.from(saved);
    }
}
 