import { defineStore } from "pinia";
import { ref, computed } from "vue";
import apiClient from "../axios";
import { all } from "axios";

export const useRoutineStore = defineStore("routine", () => {
  const routineData = ref([]);
  const allStatus = ref([]);
  const appSettings = ref({});

  function setRoutineData(data) {
    routineData.value = data;
  }

  async function fetchAppSettings() {
    try {
      const response = await apiClient.get("/app-settings/");
      const settingsMap = {};
      response.data.forEach((setting) => {
        settingsMap[setting.key] = setting.value;
      });
      appSettings.value = settingsMap;
    } catch (err) {
      console.error("Failed to fetch app settings:", err);
    }
  }

  async function fetchAllStatus() {
    try {
      const response = await apiClient.get("/data_cache/status");
      if (response.data && response.data.routine) {
        allStatus.value = response.data.routine;
      }
    } catch (err) {
      console.error("Failed to fetch status data:", err);
    }
  }

  const statusOptions = computed(() =>
    allStatus.value.map((status) => ({
      label: status.title,
      value: status.slug,
      ...status,
    })),
  );

  const getStatusBySlug = (slug) =>
    allStatus.value.find((status) => status.slug === slug);

  const getStatusByTitle = (title) =>
    allStatus.value.find((status) => status.title === title);

  const filterStatusByType = (type) =>
    allStatus.value.filter((status) => status.type === type);

  async function duplicateRoutine(slug, name) {
    try {
      const response = await apiClient.post(`/routines/${slug}/duplicate/`, {
        name,
      });
      return response.data;
    } catch (err) {
      console.error("Failed to duplicate routine:", err);
      throw err;
    }
  }

  return {
    routineData,
    setRoutineData,
    allStatus,
    appSettings,
    statusOptions,
    fetchAllStatus,
    fetchAppSettings,
    getStatusBySlug,
    getStatusByTitle,
    filterStatusByType,
    duplicateRoutine,
  };
});
