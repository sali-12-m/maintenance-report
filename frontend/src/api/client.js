import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthProbe = url.includes('/api/auth/me') || url.includes('/api/auth/login');

    if (status === 401 && !isAuthProbe && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }

    const message =
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'Unable to connect to the CMRMS server. Please verify the backend is running.'
        : error.message) ||
      'An unexpected error occurred.';

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.originalError = error;
    return Promise.reject(normalizedError);
  }
);

export function cleanParams(params = {}) {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      cleaned[key] = value;
    }
  });
  return cleaned;
}

export function unwrapData(response) {
  return response.data?.data ?? null;
}

export default apiClient;
