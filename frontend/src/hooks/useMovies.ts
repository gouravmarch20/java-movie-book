import { useCallback, useState } from 'react';
import { MovieResponse, ApiError } from '@/types';
import { getAllMovies } from '@/services';

interface UseMoviesReturn {
  movies: MovieResponse[];
  loading: boolean;
  error: string | null;
  fetchMovies: (city?: string) => Promise<void>;
}

export const useMovies = (): UseMoviesReturn => {
  const [movies, setMovies] = useState<MovieResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMovies = useCallback(async (city?: string): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllMovies(city);
      setMovies(data);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { movies, loading, error, fetchMovies };
};
