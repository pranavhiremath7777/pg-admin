import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token and selected Property ID
apiClient.interceptors.request.use(
  (config) => {
    // Normalize URL: Strip /api/v1 prefix if passed explicitly in endpoint to prevent double-prefixing
    if (config.url) {
      if (config.url.startsWith('/api/v1/')) {
        config.url = config.url.substring('/api/v1'.length);
      } else if (config.url.startsWith('/api/v1')) {
        config.url = config.url.substring('/api/v1'.length);
      }
    }

    const token = localStorage.getItem('stayhub_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const selectedPropertyId = localStorage.getItem('stayhub_selected_property_id');
    if (selectedPropertyId) {
      config.headers['X-Property-Id'] = selectedPropertyId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle unified response envelope and auth errors
apiClient.interceptors.response.use(
  (response) => {
    const resData = response.data;
    // Compatibility: if resData is an envelope with a 'data' field, ensure res.data.data also resolves gracefully
    if (resData && typeof resData === 'object' && resData.data !== undefined && resData.data !== null) {
      if (typeof resData.data === 'object' && !('data' in resData.data)) {
        try {
          Object.defineProperty(resData.data, 'data', {
            get() { return this; },
            configurable: true
          });
        } catch {
          // ignore
        }
      }
    }
    return resData;
  },
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem('stayhub_token');
      localStorage.removeItem('stayhub_user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

export default apiClient;
