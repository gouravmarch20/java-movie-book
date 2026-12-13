import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor - log outgoing requests
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error: AxiosError) => {
    console.error('[Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor - log responses and transform errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] Response ${response.status} from ${response.config.url}`);
    // Return just the data for cleaner consumption
    return response.data;
  },
  (error: AxiosError<{ message?: string }>) => {
    const timestamp = new Date().toISOString();
    
    // Transform error to consistent format
    const transformedError = {
      message: error.response?.data?.message || error.message || 'An unexpected error occurred',
      status: error.response?.status,
    };
    
    console.error(`[${timestamp}] Error ${transformedError.status || 'NETWORK'}:`, transformedError.message);
    
    return Promise.reject(transformedError);
  }
);

export default apiClient;
