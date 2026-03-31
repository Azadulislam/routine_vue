import { createApp } from "vue";
import { createPinia } from "pinia"; // Import createPinia
import "./style.css";
import "./assets/app.scss";
import App from "./App.vue";
import router from "./router";

import PrimeVue from "primevue/config";
import ToastService from "primevue/toastservice";
import ConfirmationService from "primevue/confirmationservice";
import Aura from "@primeuix/themes/aura";
import "primeicons/primeicons.css";
import apiClient, { setupInterceptors } from "./axios";

const app = createApp(App);
const pinia = createPinia(); // Create a Pinia instance

app.use(pinia); // Use Pinia
app.use(router);
app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      prefix: "p",
      darkModeSelector: ".my-app-dark",
      cssLayer: false,
    },
  },
});
app.use(ToastService);
app.use(ConfirmationService);

// Initialize auth store BEFORE setting up interceptors
import { useAuthStore } from './stores/auth';
const authStore = useAuthStore();
authStore.initializeAuth();

setupInterceptors(app);

app.mount("#app");
