<template>
  <div class="forbidden-container">
    <div class="forbidden-content">
      <div class="forbidden-icon">
        <i class="pi pi-lock" style="font-size: 4rem; color: #ef4444;"></i>
      </div>

      <h1>Access Denied</h1>
      <p class="forbidden-message">
        You don't have permission to access this page.
      </p>
      <p class="forbidden-details">
        If you believe this is a mistake, please contact your administrator.
      </p>

      <div class="forbidden-actions">
        <router-link to="/" class="btn-home">
          <i class="pi pi-home"></i>
          Go to Home
        </router-link>
        <button @click="goBack" class="btn-back">
          <i class="pi pi-arrow-left"></i>
          Go Back
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

function goBack() {
  const redirectPath = router.currentRoute.value.query.redirect;
  if (redirectPath && redirectPath !== '/forbidden') {
    router.back();
  } else {
    router.push('/');
  }
}
</script>

<style scoped>
.forbidden-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.forbidden-content {
  text-align: center;
  background: white;
  padding: 3rem;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  max-width: 500px;
}

.forbidden-icon {
  margin-bottom: 1.5rem;
}

h1 {
  font-size: 2.5rem;
  color: #1f2937;
  margin: 0 0 1rem 0;
  font-weight: 700;
}

.forbidden-message {
  font-size: 1.1rem;
  color: #4b5563;
  margin: 1rem 0 0.5rem 0;
}

.forbidden-details {
  font-size: 0.95rem;
  color: #6b7280;
  margin: 0.5rem 0 2rem 0;
}

.forbidden-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-home,
.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-home {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-home:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-back {
  background: #e5e7eb;
  color: #1f2937;
}

.btn-back:hover {
  background: #d1d5db;
  transform: translateY(-2px);
}
</style>
