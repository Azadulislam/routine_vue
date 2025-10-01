<template>
  <div id="app">
    <Header />
    <main>
      <router-view />
    </main>
    <Footer />
    <Toast />
  </div>
</template>

<script setup>
import { ref, watch, provide, onMounted } from 'vue';
import Header from './components/Header.vue';
import Footer from './components/Footer.vue';
import Toast from 'primevue/toast';

const isDarkMode = ref(false);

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
