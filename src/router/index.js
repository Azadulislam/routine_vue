
import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/Home.vue';
import Routine from '../views/Routine.vue';
import RoutineEdit from '../views/RoutineEdit.vue';
import RoomEdit from '../views/RoomEdit.vue';

import RoutineView from '../views/RoutineView.vue';

const routes = [
  {
    path: '/routine/:slug',
    name: 'RoutineView',
    component: RoutineView,
  },
  {
    path: '/routinedetails',
    name: 'RoutineDetailsView',
    component: RoutineView,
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
  },
  {
    path: '/routine/:slug/edit',
    name: 'RoutineEdit',
    component: RoutineEdit,
  },
  {
    path: '/routine/:slug/edit-room',
    name: 'RoomEdit',
    component: RoomEdit,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
