import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '../axios';

const PERMISSION_REFRESH_INTERVAL = 30 * 60 * 1000; // 30 minutes in milliseconds

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('auth_token') || null);
  const user = ref(JSON.parse(localStorage.getItem('auth_user') || 'null'));
  const permissions = ref(JSON.parse(localStorage.getItem('auth_permissions') || '[]'));
  const lastPermissionCheck = ref(parseInt(localStorage.getItem('auth_perm_check') || '0'));
  const isLoading = ref(false);
  const error = ref(null);
  let permissionRefreshTimer = null;

  const isAuthenticated = computed(() => !!token.value);
  const isSuperAdmin = computed(() => user.value?.is_superuser || false);
  const isOrgAdmin = computed(() => user.value?.is_staff && !user.value?.is_superuser || false);
  const isRegularUser = computed(() => isAuthenticated.value && !isSuperAdmin.value && !isOrgAdmin.value);

  const userRole = computed(() => {
    if (isSuperAdmin.value) return 'Super Admin';
    if (isOrgAdmin.value) return 'Organization Admin';
    if (isRegularUser.value) return 'User';
    return 'Guest';
  });

  function hasPermission(permissionCodename) {
    // Superusers have all permissions
    if (isSuperAdmin.value) {
      return true;
    }

    // Check if permission exists in the list
    // Permission format: 'app_label.codename' (e.g., 'batch.add_batch')
    return permissions.value.includes(permissionCodename);
  }

  async function refreshPermissions() {
    if (!token.value) return;

    try {
      const response = await apiClient.get('/auth/permissions/');
      if (response.data.permissions) {
        permissions.value = response.data.permissions;
        localStorage.setItem('auth_permissions', JSON.stringify(permissions.value));
        lastPermissionCheck.value = Date.now();
        localStorage.setItem('auth_perm_check', lastPermissionCheck.value.toString());
      }
    } catch (err) {
      // Silent fail - don't interrupt user experience
      console.log('Permission refresh failed, continuing with cached permissions');
    }
  }

  function startPermissionRefreshTimer() {
    // Clear existing timer
    if (permissionRefreshTimer) {
      clearInterval(permissionRefreshTimer);
    }

    // Refresh permissions every 30 minutes
    permissionRefreshTimer = setInterval(() => {
      refreshPermissions();
    }, PERMISSION_REFRESH_INTERVAL);
  }

  function stopPermissionRefreshTimer() {
    if (permissionRefreshTimer) {
      clearInterval(permissionRefreshTimer);
      permissionRefreshTimer = null;
    }
  }

  async function login(credentials) {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await apiClient.post('/auth/login/', credentials);

      if (response.data.token && response.data.user) {
        token.value = response.data.token;
        user.value = response.data.user;
        permissions.value = response.data.permissions || [];

        // Store in localStorage
        localStorage.setItem('auth_token', token.value);
        localStorage.setItem('auth_user', JSON.stringify(user.value));
        localStorage.setItem('auth_permissions', JSON.stringify(permissions.value));
        lastPermissionCheck.value = Date.now();
        localStorage.setItem('auth_perm_check', lastPermissionCheck.value.toString());

        // Set token in axios headers
        apiClient.defaults.headers.common['Authorization'] = `Token ${token.value}`;

        // Start permission refresh timer
        startPermissionRefreshTimer();

        return { success: true };
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      error.value = err.response?.data?.error || err.message || 'Login failed';
      return { success: false, error: error.value };
    } finally {
      isLoading.value = false;
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    permissions.value = [];

    // Remove from localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_permissions');
    localStorage.removeItem('auth_perm_check');

    // Stop permission refresh timer
    stopPermissionRefreshTimer();

    // Remove token from axios headers
    delete apiClient.defaults.headers.common['Authorization'];
  }

  async function checkAuth() {
    if (!token.value) return false;

    try {
      // Set token in axios headers
      apiClient.defaults.headers.common['Authorization'] = `Token ${token.value}`;

      // Verify token by getting user info with permissions
      const response = await apiClient.get('/auth/user/');
      user.value = response.data;
      permissions.value = response.data.permissions || [];

      // Update localStorage
      localStorage.setItem('auth_user', JSON.stringify(user.value));
      localStorage.setItem('auth_permissions', JSON.stringify(permissions.value));
      lastPermissionCheck.value = Date.now();
      localStorage.setItem('auth_perm_check', lastPermissionCheck.value.toString());

      return true;
    } catch (err) {
      // Token is invalid, logout
      logout();
      return false;
    }
  }

  function initializeAuth() {
    if (token.value) {
      apiClient.defaults.headers.common['Authorization'] = `Token ${token.value}`;

      // Start permission refresh timer on app initialization
      startPermissionRefreshTimer();

      // Check if permissions need refresh (older than 30 minutes)
      const now = Date.now();
      if (now - lastPermissionCheck.value > PERMISSION_REFRESH_INTERVAL) {
        refreshPermissions();
      }
    }
  }

  return {
    // State
    token,
    user,
    permissions,
    lastPermissionCheck,
    isLoading,
    error,

    // Getters
    isAuthenticated,
    isSuperAdmin,
    isOrgAdmin,
    isRegularUser,
    userRole,

    // Actions
    login,
    logout,
    checkAuth,
    initializeAuth,
    hasPermission,
    refreshPermissions,
  };
});