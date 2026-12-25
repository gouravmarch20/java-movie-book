import apiClient from '@/lib/api/client';
import { CustomerRequest, CustomerResponse, BookingResponse } from '@/types';

export const getAllCustomers = async (): Promise<CustomerResponse[]> => {
  const data = await apiClient.get('/customers');
  return data as unknown as CustomerResponse[];
};

export const getCustomerByEmail = async (email: string): Promise<CustomerResponse> => {
  const data = await apiClient.get(`/customers/by-email/${encodeURIComponent(email)}`);
  return data as unknown as CustomerResponse;
};

export const createCustomer = async (request: CustomerRequest): Promise<CustomerResponse> => {
  const data = await apiClient.post('/customers', request);
  return data as unknown as CustomerResponse;
};

export const getCustomerBookings = async (customerId: number): Promise<BookingResponse[]> => {
  const data = await apiClient.get(`/customers/${customerId}/bookings`);
  return data as unknown as BookingResponse[];
};
