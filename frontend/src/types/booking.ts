export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';

export interface BookingRequest {
  customerId: number;
  seatLabels: string[];
}

export interface UpdateBookingRequest {
  customerId: number;
  action: 'CONFIRM' | 'CANCEL';
}

export interface BookingResponse {
  id: number;
  showId: number;
  movieTitle: string;
  theatreName: string;
  city: string;
  customerId: number;
  customerName: string;
  seatLabels: string[];
  totalAmount: number;
  status: BookingStatus;
  bookedAt: string;
  confirmedAt: string | null;
  expiresAt: string;
}
