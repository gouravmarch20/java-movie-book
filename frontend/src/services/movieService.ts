import apiClient from '@/lib/api/client';
import { MovieResponse, MovieRequest } from '@/types';

/**
 * Movies with active shows in the given city (all active movies when omitted).
 */
export const getAllMovies = async (city?: string): Promise<MovieResponse[]> => {
  const data = await apiClient.get('/movies', { params: { city } });
  return data as unknown as MovieResponse[];
};

/**
 * Movie detail; pass the city to get the movie's screened languages there.
 */
export const getMovieById = async (id: number, city?: string): Promise<MovieResponse> => {
  const data = await apiClient.get(`/movies/${id}`, { params: { city } });
  return data as unknown as MovieResponse;
};

export const createMovie = async (data: MovieRequest): Promise<MovieResponse> => {
  const response = await apiClient.post('/movies', data);
  return response as unknown as MovieResponse;
};
