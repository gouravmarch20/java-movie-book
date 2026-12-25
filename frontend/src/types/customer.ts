export interface CustomerResponse {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string | null;
}

export interface CustomerRequest {
  name: string;
  email: string;
  phone: string;
  city?: string;
}
