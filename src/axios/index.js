import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
  headers: {
    'Content-type': 'application/json',
  },
});

export const setupInterceptors = (app) => {
  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      app.config.globalProperties.$toast.add({
        severity: 'error',
        summary: 'Error',
        detail: error.message,
        life: 3000,
      });
      return Promise.reject(error);
    }
  );
};

export default apiClient;