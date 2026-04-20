import axios from 'axios';
import { store } from '../store';
import { logout, updateTokens } from '../store/slices/authSlice';

const API_BASE_URL = 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT
api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Refresh & Expiry
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Prevent infinite loops if refresh fails
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = store.getState().auth.refreshToken;
      
      if (refreshToken) {
        try {
          // Attempting token refresh
          const response = await axios.post(`${API_BASE_URL}/auth/refresh-tokens`, {
            refreshToken
          });
          
          const { tokens } = response.data.data;
          
          // Update Redux Store & LocalStorage
          store.dispatch(updateTokens({ tokens }));
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${tokens.access.token}`;
          return api(originalRequest);
        } catch (refreshError) {
          // If refresh fails, log out
          store.dispatch(logout());
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      } else {
        // No refresh token available
        store.dispatch(logout());
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
