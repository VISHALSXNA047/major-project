import axios from 'axios';
import { store } from '../store';
import { logout, setCredentials } from '../store/slices/authSlice';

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

    // Handle 401 Unauthorized (Token Expiry)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (refreshToken) {
        try {
          // Attempt to refresh token
          const refreshRes = await axios.post(`${API_BASE_URL}/auth/refresh-tokens`, { refreshToken });
          
          if (refreshRes.data.success) {
            const { access, refresh } = refreshRes.data.data.tokens;
            
            // Update store and localStorage
            store.dispatch(setCredentials({ 
              user: store.getState().auth.user, 
              token: access.token 
            }));
            localStorage.setItem('refreshToken', refresh.token);
            
            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${access.token}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          // Refresh failed -> Force logout
          store.dispatch(logout());
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      } else {
        // No refresh token -> Force logout
        store.dispatch(logout());
        window.location.href = '/login';
      }
    }

    // Global Error Handling
    const message = error.response?.data?.message || 'A network error occurred. Please try again.';
    console.error(`[API Error]: ${message}`, error);

    return Promise.reject(error);
  }
);

export default api;
