
import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import Home from '../views/Home.vue';
import Routine from '../views/Routine.vue';
import RoutineEdit from '../views/RoutineEdit.vue';
import RoomEdit from '../views/RoomEdit.vue';
import RoutineView from '../views/RoutineView.vue';
import Teachers from '../views/Teachers.vue';
import Departments from '../views/Departments.vue';
import Classrooms from '../views/Classrooms.vue';
import Login from '../views/Login.vue';
import AdminDashboard from '../views/AdminDashboard.vue';
import Forbidden from '../views/Forbidden.vue';
import PermissionManagement from '../views/PermissionManagement.vue';

const routes = [
  {
    path: '/routine/:slug',
    name: 'RoutineView',
    component: RoutineView,
    meta: { requiresAuth: true },
  },
  {
    path: '/routinedetails',
    name: 'RoutineDetailsView',
    component: RoutineView,
    meta: { requiresAuth: true },
  },
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
  {
    path: '/routine',
    name: 'Routine',
    component: Routine,
    meta: { requiresAuth: true },
  },
  {
    path: '/routine/:slug/edit',
    name: 'RoutineEdit',
    component: RoutineEdit,
    meta: { requiresAuth: true },
  },
  {
    path: '/routine/:slug/edit-room',
    name: 'RoomEdit',
    component: RoomEdit,
    meta: { requiresAuth: true },
  },
  {
    path: '/teachers',
    name: 'Teachers',
    component: Teachers,
    meta: { requiresAuth: true },
  },
  {
    path: '/departments',
    name: 'Departments',
    component: Departments,
    meta: { requiresAuth: true },
  },
  {
    path: '/classrooms',
    name: 'Classrooms',
    component: Classrooms,
    meta: { requiresAuth: true },
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { guestOnly: true },
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAuth: true },
  },
  {
    path: '/forbidden',
    name: 'Forbidden',
    component: Forbidden,
  },
  {
    path: '/permissions',
    name: 'PermissionManagement',
    component: PermissionManagement,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation guard
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();

  // Check if user is authenticated
  const isAuthenticated = await authStore.checkAuth();

  // Routes that require authentication
  if (to.meta.requiresAuth && !isAuthenticated) {
    next({
      name: 'Login',
      query: { redirect: to.fullPath }
    });
    return;
  }

  // Routes that are only for guests (login page)
  if (to.meta.guestOnly && isAuthenticated) {
    next('/');
    return;
  }

  // Check required permissions (if meta.requiredPermission is set)
  if (to.meta.requiredPermission && isAuthenticated) {
    if (!authStore.hasPermission(to.meta.requiredPermission)) {
      next({
        name: 'Forbidden',
        query: { redirect: to.fullPath }
      });
      return;
    }
  }

  next();
});

export default router;
