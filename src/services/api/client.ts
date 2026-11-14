import axios from 'axios';

const API_BASE_URL = 'https://api.flexiwallet.app/v1'; // Placeholder for production API

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request Interceptor (Inject Auth token)
apiClient.interceptors.request.use(
  (config) => {
    // In production, fetch token securely
    const token = 'MOCK_BEARER_TOKEN_FLEXIWALLET_SECURE';
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor (Handle uniform errors)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = {
      code: error.response?.data?.code || 'UNKNOWN_ERROR',
      message: error.response?.data?.message || 'We couldn’t complete that request. Please try again.',
      status: error.response?.status || 500,
    };
    return Promise.reject(customError);
  }
);
