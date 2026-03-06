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
            <li v-for="item in navItems" :key="item.to">
              <router-link class="text-white transition hover:text-gray-500/75" :to="item.to"> {{ item.label }} </router-link>
            </li>
          </ul>
        </nav>

        <div class="flex items-center gap-4">
          <div class="hidden sm:flex sm:gap-4">
            <Button :icon="isDarkMode ? 'pi pi-sun' : 'pi pi-moon'" @click="toggleDarkMode" />
            <router-link to="/login" class="block rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700">
              Login
            </router-link>

            <a class="block rounded-md bg-gray-100 px-5 py-2.5 text-sm font-medium text-blue-600 transition hover:text-blue-600/75" href="#">
              Register
            </a>
          </div>

          <div class="md:hidden">
            <Button icon="pi pi-bars" @click="visible = true" />
            <Drawer v-model:visible="visible" header="Menu" position="right">
              <ul class="flex flex-col gap-4 text-sm p-4">
                <li v-for="item in navItems" :key="item.to">
                  <router-link class="text-black transition hover:text-gray-500/75" :to="item.to"> {{ item.label }} </router-link>
                </li>
                <li>
                  <router-link to="/login" class="block rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700">
                    Login
                  </router-link>
                </li>
                <li>
                  <a class="block rounded-md bg-gray-100 px-5 py-2.5 text-sm font-medium text-blue-600 transition hover:text-blue-600/75" href="#">
                    Register
                  </a>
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
  </header>
</template>

<script setup>
import { ref, inject } from 'vue';

const visible = ref(false);

const navItems = ref([
  { to: '/', label: 'Home' },
  { to: '/routine', label: 'Routine' },
  { to: '/routinedetails', label: 'Routine Details' },
  { to: '/teachers', label: 'Teachers' },
  { to: '/departments', label: 'Departments' },
  { to: '/classrooms', label: 'Classrooms' },
]);

const isDarkMode = inject('isDarkMode');
const toggleDarkMode = inject('toggleDarkMode');
</script>
