<template>
  <header class="bg-gray-900 text-white">
    <div class="mx-auto flex max-w-screen-xl items-center gap-8 p-4 sm:px-6 lg:px-8">
      <a class="block text-teal-600" href="#">
        <span class="sr-only">Home</span>
        <h1 class="text-2xl font-bold">Student Mgmt</h1>
      </a>

      <div class="flex flex-1 items-center justify-end md:justify-between">
        <nav aria-label="Global" class="hidden md:block">
          <ul class="flex items-center gap-6 text-sm">
            <li v-for="item in visibleNavItems" :key="item.to">
              <router-link class="text-white transition hover:text-gray-500/75" :to="item.to"> {{ item.label }} </router-link>
            </li>
          </ul>
        </nav>

        <div class="flex items-center gap-4">
          <div class="hidden sm:flex sm:gap-4">
            <Button :icon="isDarkMode ? 'pi pi-sun' : 'pi pi-moon'" @click="toggleDarkMode" />

            <!-- User Menu for authenticated users -->
            <div v-if="authStore.isAuthenticated" class="relative">
              <Button
                @click="showUserMenu = !showUserMenu"
                class="flex items-center gap-2 bg-gray-700 hover:bg-gray-600"
              >
                <i class="pi pi-user"></i>
                <span class="hidden md:inline">{{ authStore.user?.username }}</span>
                <i class="pi pi-chevron-down text-xs"></i>
              </Button>

              <!-- Dropdown Menu -->
              <div
                v-if="showUserMenu"
                class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50"
                @click.stop
              >
                <div class="py-1">
                  <div class="px-4 py-2 text-sm text-gray-700 border-b">
                    <div class="font-medium">{{ authStore.user?.first_name }} {{ authStore.user?.last_name }}</div>
                    <div class="text-xs text-gray-500">{{ authStore.userRole }}</div>
                  </div>
                  <button
                    @click="handleLogout"
                    class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <i class="pi pi-sign-out"></i>
                    Logout
                  </button>
                </div>
              </div>
            </div>

            <!-- Login/Register for unauthenticated users -->
            <div v-else>
              <router-link to="/login" class="block rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700">
                Login
              </router-link>
            </div>
          </div>

          <div class="md:hidden">
            <Button icon="pi pi-bars" @click="visible = true" />
            <Drawer v-model:visible="visible" header="Menu" position="right">
              <ul class="flex flex-col gap-4 text-sm p-4">
                <li v-for="item in visibleNavItems" :key="item.to">
                  <router-link class="text-black transition hover:text-gray-500/75" :to="item.to"> {{ item.label }} </router-link>
                </li>

                <!-- Mobile User Menu -->
                <li v-if="authStore.isAuthenticated" class="border-t pt-4">
                  <div class="text-black mb-2">
                    <div class="font-medium">{{ authStore.user?.first_name }} {{ authStore.user?.last_name }}</div>
                    <div class="text-xs text-gray-500">{{ authStore.userRole }}</div>
                  </div>
                  <button
                    @click="handleLogout"
                    class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded flex items-center gap-2"
                  >
                    <i class="pi pi-sign-out"></i>
                    Logout
                  </button>
                </li>

                <!-- Mobile Login -->
                <li v-else>
                  <router-link to="/login" class="block rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700">
                    Login
                  </router-link>
                </li>

                <li>
                  <Button :icon="isDarkMode ? 'pi pi-sun' : 'pi pi-moon'" @click="toggleDarkMode" class="w-full" />
                </li>
              </ul>
            </Drawer>
          </div>
        </div>
      </div>
    </div>

    <!-- Overlay to close dropdown when clicking outside -->
    <div
      v-if="showUserMenu"
      class="fixed inset-0 z-40"
      @click="showUserMenu = false"
    ></div>
  </header>
</template>

<script setup>
import { ref, inject, computed, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();
const visible = ref(false);
const showUserMenu = ref(false);

const navItems = ref([
  { to: '/', label: 'Home' },
  { to: '/routine', label: 'Routine', requiresAuth: true },
  { to: '/routinedetails', label: 'Routine Details', requiresAuth: true },
  { to: '/teachers', label: 'Teachers', requiresAuth: true },
  { to: '/departments', label: 'Departments', requiresAuth: true },
  { to: '/classrooms', label: 'Classrooms', requiresAuth: true },
  { to: '/admin', label: 'Admin Dashboard', requiresAuth: true, adminOnly: true },
]);

// Filter nav items based on authentication and role
const visibleNavItems = computed(() => {
  if (!authStore.isAuthenticated) {
    return navItems.value.filter(item => !item.requiresAuth);
  }

  return navItems.value.filter(item => {
    if (!item.requiresAuth) return true;
    if (item.adminOnly && !authStore.isSuperAdmin && !authStore.isOrgAdmin) return false;
    return true;
  });
});

const isDarkMode = inject('isDarkMode');
const toggleDarkMode = inject('toggleDarkMode');

const handleLogout = () => {
  authStore.logout();
  showUserMenu.value = false;
};

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
  if (!event.target.closest('.relative')) {
    showUserMenu.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>
