export interface Seat {
  label: string;
  reserved: boolean;
}

export interface ShowSummary {
  id: number;
  movieTitle: string;
  theatreName: string;
  city: string;
  startsAt: string;
  endsAt: string;
  ticketPrice: number;
  availableSeats: number;
  language: string;
}

export interface ShowDetail {
  id: number;
  movieTitle: string;
  theatreName: string;
  city: string;
  startsAt: string;
  endsAt: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  seats: Seat[];
  language: string;
}

export interface ShowQuery {
  movieId?: number;
  city?: string;
  date?: string;
  language?: string;
}
