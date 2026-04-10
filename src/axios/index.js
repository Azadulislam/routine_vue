import axios from "axios";
import { useOrgStore } from '../stores/org';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-type": "application/json",
  },
});

// Request interceptor to add auth token and organization ID
apiClient.interceptors.request.use(
  (config) => {
    // Inject organization ID from store if available
    try {
      const orgStore = useOrgStore();
      if (orgStore.currentOrgId) {
        config.headers['X-Organization-ID'] = orgStore.currentOrgId;
      }
    } catch (e) {
      // Pinia might not be initialized yet in some cases
    }

    // Always set Authorization header from defaults if available
    const authHeader = apiClient.defaults.headers.common['Authorization'];
    if (authHeader && !config.headers.Authorization) {
      config.headers.Authorization = authHeader;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401 and 403 errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth data
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      delete apiClient.defaults.headers.common['Authorization'];

      // Redirect to login if not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    if (error.response?.status === 403) {
      // Handle permission denied (similar to routine_admin_vue)
      window.dispatchEvent(new CustomEvent('permission-denied', {
        detail: { url: error.config?.url }
      }));
    }

    // Show error toast if available
    if (error.response?.data?.error) {
      // Assuming toast is available globally
      if (window.$toast) {
        window.$toast.add({
          severity: "error",
          summary: "Error",
          detail: error.response.data.error,
          life: 3000,
        });
      }
    }

    return Promise.reject(error);
  },
);

export const setupInterceptors = (app) => {
  // Store toast globally for interceptors
  if (app.config.globalProperties.$toast) {
    window.$toast = app.config.globalProperties.$toast;
  }
};

export default apiClient;
