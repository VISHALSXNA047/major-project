import { useState, useCallback } from 'react';
import { useSnackbar } from 'notistack';

/**
 * useApi Hook
 * Standardizes loading, error, and success handling for API calls
 * @param {Function} apiFunc - The service function to call
 * @param {Object} options - Success/Error callbacks and messages
 */
const useApi = (apiFunc, options = {}) => {
  const [data, setData] = useState(options.initialData || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { enqueueSnackbar } = useSnackbar();

  const request = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiFunc(...args);
      
      if (response.success) {
        setData(response.data);
        if (options.successMessage) {
          enqueueSnackbar(options.successMessage, { variant: 'success' });
        }
        if (options.onSuccess) options.onSuccess(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Action failed');
      }
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'A network error occurred';
      setError(message);
      enqueueSnackbar(message, { variant: 'error' });
      if (options.onError) options.onError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [apiFunc, enqueueSnackbar, options]);

  return { data, loading, error, request, setData };
};

export default useApi;
