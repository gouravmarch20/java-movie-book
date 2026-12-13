export interface MovieResponse {
  id: number;
  title: string;
  language: string;
  genre: string;
  durationMinutes: number;
  certificate: string;
  description: string;
  posterUrl: string;
  trailerUrl: string;
}

export interface MovieRequest {
  title: string;
  language: string;
  genre: string;
  durationMinutes: number;
  certificate: string;
  description: string;
  posterUrl: string;
  trailerUrl: string;
}
