import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useRoutineStore = defineStore('routine', () => {
  const routineData = ref([]);

  function setRoutineData(data) {
    routineData.value = data;
  }

  return { routineData, setRoutineData };
});