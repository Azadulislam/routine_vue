import { defineStore } from "pinia";
import { ref, computed } from "vue";
import apiClient from "../axios";
import { all } from "axios";

export const useRoutineStore = defineStore("routine", () => {
  const routineData = ref([]);
  const allStatus = ref([]);

  function setRoutineData(data) {
    routineData.value = data;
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

  return {
    routineData,
    setRoutineData,
    allStatus,
    statusOptions,
    fetchAllStatus,
    getStatusBySlug,
    getStatusByTitle,
    filterStatusByType,
  };
});
