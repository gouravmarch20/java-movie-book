import apiClient from '@/lib/api/client';
import { TheatreResponse } from '@/types';

/**
 * Distinct cities with active shows — feeds the city selector.
 */
export const getCities = async (): Promise<string[]> => {
  const data = await apiClient.get('/theatres/cities');
  return data as unknown as string[];
};

export const getTheatres = async (city?: string): Promise<TheatreResponse[]> => {
  const data = await apiClient.get('/theatres', { params: { city } });
  return data as unknown as TheatreResponse[];
};
