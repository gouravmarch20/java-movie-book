import apiClient from '@/lib/api/client';
import { MovieResponse, MovieRequest } from '@/types';

/**
 * Get all movies from the backend
 */
export const getAllMovies = async (): Promise<MovieResponse[]> => {
  return apiClient.get('/movies');
};

/**
 * Get a single movie by ID
 */
export const getMovieById = async (id: number): Promise<MovieResponse> => {
  return apiClient.get(`/movies/${id}`);
};

/**
 * Create a new movie
 */
export const createMovie = async (data: MovieRequest): Promise<MovieResponse> => {
  return apiClient.post('/movies', data);
};
