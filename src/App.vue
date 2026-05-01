<template>
  <div id="app">
    <Header v-if="!isLoginPage" />
    <main class="min-h-[calc(100vh-10.6rem)]">
      <router-view />
    </main>
    <Footer v-if="!isLoginPage" />
    <Toast />
  </div>
</template>

<script setup>
import { ref, watch, provide, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import Header from './components/Header.vue';
import Footer from './components/Footer.vue';
import Toast from 'primevue/toast';

const isDarkMode = ref(false);
const route = useRoute();

const isLoginPage = computed(() => route.path === '/login');

const toggleDarkMode = () => {
  isDarkMode.value = !isDarkMode.value;
  localStorage.setItem('darkMode', isDarkMode.value);
};

watch(isDarkMode, (newVal) => {
  if (newVal) {
    document.documentElement.classList.add('my-app-dark');
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('my-app-dark');
    document.documentElement.classList.remove('dark');
  }
});

onMounted(() => {
  const darkMode = localStorage.getItem('darkMode');
  if (darkMode) {
    isDarkMode.value = JSON.parse(darkMode);
  }
});

provide('isDarkMode', isDarkMode);
provide('toggleDarkMode', toggleDarkMode);
</script>

<style>
/* Add any global styles here */
</style>
