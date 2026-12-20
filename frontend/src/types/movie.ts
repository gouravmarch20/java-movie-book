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
  /** Only populated by GET /movies/{id}?city=... — empty on the list endpoint. */
  languages?: string[];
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
