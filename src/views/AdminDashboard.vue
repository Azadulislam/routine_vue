<template>
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p class="mt-2 text-sm text-gray-600">
          Welcome back, {{ authStore.user?.first_name || authStore.user?.username }}!
          You are logged in as <span class="font-medium">{{ authStore.userRole }}</span>.
        </p>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="pi pi-users text-2xl text-blue-600"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats.users }}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="pi pi-building text-2xl text-green-600"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Organizations</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats.organizations }}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="pi pi-graduation-cap text-2xl text-purple-600"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Teachers</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats.teachers }}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-5">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <i class="pi pi-calendar text-2xl text-orange-600"></i>
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">Routines</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ stats.routines }}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Admin Actions -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <!-- Super Admin Only -->
        <div v-if="authStore.isSuperAdmin" class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Super Admin Actions</h3>
            <div class="space-y-3">
              <router-link
                to="/admin/organizations"
                class="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <i class="pi pi-building mr-2"></i>
                Manage Organizations
              </router-link>
              <router-link
                to="/admin/users"
                class="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
              >
                <i class="pi pi-users mr-2"></i>
                Manage Users
              </router-link>
            </div>
          </div>
        </div>

        <!-- Organization Admin Actions -->
        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Management Actions</h3>
            <div class="space-y-3">
              <router-link
                to="/admin/teachers"
                class="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
              >
                <i class="pi pi-graduation-cap mr-2"></i>
                Manage Teachers
              </router-link>
              <router-link
                to="/admin/classrooms"
                class="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700"
              >
                <i class="pi pi-home mr-2"></i>
                Manage Classrooms
              </router-link>
              <router-link
                to="/admin/timeslots"
                class="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
              >
                <i class="pi pi-clock mr-2"></i>
                Manage Timeslots
              </router-link>
              <router-link
                to="/admin/courses"
                class="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                <i class="pi pi-book mr-2"></i>
                Manage Courses
              </router-link>
            </div>
          </div>
        </div>

        <!-- Routine Management -->
        <div class="bg-white overflow-hidden shadow rounded-lg">
          <div class="p-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Routine Management</h3>
            <div class="space-y-3">
              <router-link
                to="/routine"
                class="w-full flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <i class="pi pi-calendar mr-2"></i>
                View Routines
              </router-link>
              <router-link
                to="/routine/new"
                class="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700"
              >
                <i class="pi pi-plus mr-2"></i>
                Create New Routine
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth';
import apiClient from '../axios';

const authStore = useAuthStore();

const stats = ref({
  users: 0,
  organizations: 0,
  teachers: 0,
  routines: 0,
});

const loadStats = async () => {
  try {
    // Load stats from various endpoints
    const [usersRes, orgsRes, teachersRes, routinesRes] = await Promise.allSettled([
      authStore.isSuperAdmin ? apiClient.get('/auth/users/') : Promise.resolve({ data: { count: 0 } }),
      apiClient.get('/organizations/'),
      apiClient.get('/teacher_management/teachers/'),
      apiClient.get('/routine/routines/'),
    ]);

    stats.value.users = usersRes.status === 'fulfilled' ? usersRes.value.data.count || 0 : 0;
    stats.value.organizations = orgsRes.status === 'fulfilled' ? orgsRes.value.data.count || orgsRes.value.data.length || 0 : 0;
    stats.value.teachers = teachersRes.status === 'fulfilled' ? teachersRes.value.data.count || teachersRes.value.data.length || 0 : 0;
    stats.value.routines = routinesRes.status === 'fulfilled' ? routinesRes.value.data.count || routinesRes.value.data.length || 0 : 0;
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
};

onMounted(() => {
  loadStats();
});
</script>