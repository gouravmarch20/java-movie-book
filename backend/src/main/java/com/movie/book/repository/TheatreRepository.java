package com.movie.book.repository;
import com.movie.book.entity.Theatre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface  TheatreRepository extends JpaRepository<Theatre,Long> {
    List<Theatre> findByCityIgnoreCaseOrderByName(String city);

}
