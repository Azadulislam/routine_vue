import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-type": "application/json",
  },
});

export const setupInterceptors = (app) => {
  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      app.config.globalProperties.$toast.add({
        severity: "error",
        summary: "Error",
        detail: error.message,
        life: 3000,
      });
      return Promise.reject(error);
    },
  );
};

export default apiClient;
