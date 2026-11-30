import axios, { AxiosInstance, AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';

// Get the backend base URL from environment configuration
// For Android Emulator: 10.0.2.2 (maps to host localhost)
// For iOS Emulator: localhost
// For Physical Devices: use your machine's local IP address
// For Production: use the deployed HTTPS URL
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://192.168.0.181:5000/api';

// Create axios instance with /api prefix in baseURL
// This means all API calls use relative paths like /device/dashboard, /contacts, etc.
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error reading auth token:', error);
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (!error.response) {
      // Network error
      error.response = {
        status: 0,
        data: { error: { code: 'NETWORK_ERROR', message: 'Network error. Please check your connection.' } },
      };
    }

    // Handle unauthorized - clear token and redirect to login
    if (error.response.status === 401 || error.response.status === 403) {
      SecureStore.deleteItemAsync('auth_token').catch(() => {});
    }

    return Promise.reject(error);
  }
);

export default api;

export type { AxiosInstance, AxiosError };

// Convenience types for API responses
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
}