import { useState } from 'react';
import { MovieResponse, MovieRequest, ApiError } from '@/types';
import { getAllMovies, getMovieById, createMovie } from '@/services';

interface UseMoviesReturn {
  movies: MovieResponse[];
  loading: boolean;
  error: string | null;
  fetchMovies: () => Promise<void>;
  fetchMovie: (id: number) => Promise<MovieResponse | null>;
  addMovie: (data: MovieRequest) => Promise<MovieResponse | null>;
}

export const useMovies = (): UseMoviesReturn => {
  const [movies, setMovies] = useState<MovieResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch all movies
   */
  const fetchMovies = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getAllMovies();
      setMovies(data);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch a single movie by ID
   */
  const fetchMovie = async (id: number): Promise<MovieResponse | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getMovieById(id);
      return data;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create a new movie
   */
  const addMovie = async (data: MovieRequest): Promise<MovieResponse | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const newMovie = await createMovie(data);
      setMovies((prev) => [...prev, newMovie]);
      return newMovie;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    movies,
    loading,
    error,
    fetchMovies,
    fetchMovie,
    addMovie,
  };
};
