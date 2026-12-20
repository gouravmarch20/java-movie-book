import apiClient from '@/lib/api/client';
import { ShowDetail, ShowQuery, ShowSummary } from '@/types';

/**
 * Show summaries, filterable by movie/city/date/language. Any filter left
 * undefined is omitted from the query string so the backend treats it as
 * "no constraint".
 */
export const getShows = async (query: ShowQuery): Promise<ShowSummary[]> => {
  const params: Record<string, string | number> = {};
  if (query.movieId !== undefined) params.movieId = query.movieId;
  if (query.city) params.city = query.city;
  if (query.date) params.date = query.date;
  if (query.language) params.language = query.language;
  const data = await apiClient.get('/shows', { params });
  return data as unknown as ShowSummary[];
};

/**
 * Show detail with seats in row-major order (A1, A2, ... J12).
 */
export const getShowById = async (id: number): Promise<ShowDetail> => {
  const data = await apiClient.get(`/shows/${id}`);
  return data as unknown as ShowDetail;
};
