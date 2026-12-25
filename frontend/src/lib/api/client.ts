import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    console.log(`[REQ] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error: AxiosError) => {
    console.error('[Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`[RES] ${response.status} ${response.config.url}`);
    return response.data;
  },
  (error: AxiosError<{ error?: string; message?: string }>) => {
    // Backend returns { "error": "...", "status": 404 }
    // so read "error" field first, then fall back to "message"
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    const status = error.response?.status;

    console.error(`[ERR] ${status ?? 'NETWORK'}: ${message}`);

    return Promise.reject({ message, status });
  }
);

export default apiClient;
