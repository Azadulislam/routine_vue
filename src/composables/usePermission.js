import { useAuthStore } from '../stores/auth';

export function usePermission() {
  const authStore = useAuthStore();

  const hasPermission = (perm) => authStore.hasPermission(perm);
  const hasAnyPermission = (perms) => authStore.hasAnyPermission(perms);
  const hasAllPermissions = (perms) => authStore.hasAllPermissions(perms);

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isSuperAdmin: authStore.isSuperAdmin,
    isOrgAdmin: authStore.isOrgAdmin,
    isAuthenticated: authStore.isAuthenticated,
  };
}
