import apiClient from '@/lib/api/client';
import { BookingRequest, BookingResponse, UpdateBookingRequest } from '@/types';

export const createBooking = async (
  showId: number,
  request: BookingRequest
): Promise<BookingResponse> => {
  const data = await apiClient.post(`/bookings/shows/${showId}`, request);
  return data as unknown as BookingResponse;
};

export const updateBooking = async (
  bookingId: number,
  request: UpdateBookingRequest
): Promise<BookingResponse> => {
  const data = await apiClient.patch(`/bookings/${bookingId}`, request);
  return data as unknown as BookingResponse;
};

export const getBookingById = async (id: number): Promise<BookingResponse> => {
  const data = await apiClient.get(`/bookings/${id}`);
  return data as unknown as BookingResponse;
};
