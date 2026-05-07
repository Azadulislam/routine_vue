<template>
  <div class="container mx-auto py-4">
    <Toast />
    <div class="bg-white dark:bg-gray-800 rounded-lg mb-6">
      <div class="text-center mb-6">
        <div class="flex justify-between items-center mb-4 relative">
          <div class="flex-1">
            <h2
              class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-1"
            >
              {{ organizationName }}
            </h2>
            <h3
              class="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2"
            >
              {{ departmentName }}
            </h3>
            <p class="text-gray-600 dark:text-gray-400">
              Class Routine {{ semesterCodeRoutineYear }} {{ routineSubtitle }}
            </p>
            <p class="text-gray-500 dark:text-gray-500 text-sm">
              {{ effectiveDate }}
            </p>
          </div>
          <div class="flex gap-2 absolute right-0">
            <Button
              icon="pi pi-eye"
              label="View Routine"
              class="p-button-info"
              @click="viewRoutine(routineSlug)"
            />
            <Button
              icon="pi pi-pencil"
              label="Edit Routine"
              class="p-button-warning"
              @click="editRoutine(routineSlug)"
            />
          </div>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table
          class="min-w-full bg-white dark:bg-gray-800 border border-gray-300 border-collapse routineTable"
        >
          <thead>
            <tr class="bg-gray-100 dark:bg-gray-700">
              <th
                rowspan="2"
                class="day-time-cell py-2 px-4 border border-gray-300 text-sm font-semibold text-gray-700 dark:text-gray-200 relative overflow-hidden"
              >
                <span class="day-text">Day</span>
                <span class="time-text">Time</span>
              </th>
              <th
                v-for="timeslot in timeslots"
                :key="timeslot.timeslot_id"
                class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                {{ timeslot.slot_name }}
              </th>
            </tr>
            <tr class="bg-gray-100 dark:bg-gray-700">
              <th
                v-for="timeslot in timeslots"
                :key="timeslot.timeslot_id"
                class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                {{ timeslot.start_time.substring(0, 5) }}-{{
                  timeslot.end_time.substring(0, 5)
                }}
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-if="routineData?.days?.length">
              <tr
                v-for="(dayData, dayIndex) in routineData.days"
                :key="dayIndex"
              >
                <template v-if="dayData.status !== 'Weekend'">
                  <td class="py-2 px-4 border border-gray-300 font-medium">
                    {{ dayData.day }}
                  </td>
                  <template v-for="slot in dayData.slots" :key="slot.id">
                    <td
                      v-if="slot.type !== 'hidden'"
                      :colspan="slot.colspan || 1"
                      :class="{
                        'bg-yellow-100 text-center font-medium dark:bg-yellow-600':
                          slot.type === 'break',
                        'bg-blue-100 text-center font-medium dark:bg-blue-600':
                          slot.type === 'lunch',
                        'relative group':
                          slot.type === 'Available' || slot.type === 'empty',
                        'py-2 px-4 border border-gray-300': true,
                      }"
                    >
                      <div v-if="slot.type === 'Available'">
                        {{ slot.course?.course_code || slot.course?.code || ""
                        }}<br />
                        {{
                          slot.teacher?.teacher_code || slot.teacher?.code || ""
                        }}
                        <br />
                        <template v-if="slot.room">
                          Room - {{ slot.room?.room_number || "" }}
                        </template>
                        <span v-if="slot.note"><br />{{ slot.note }}</span>
                      </div>
                      <div
                        v-else-if="
                          slot.type === 'break' || slot.type === 'lunch'
                        "
                      >
                        {{ slot.content }}
                      </div>
                      <div v-else-if="slot.type === 'empty'">
                        <!-- Empty slot content -->
                      </div>
                      <template v-if="slot.edit">
                        <i
                          @click="
                            (slot.type === 'Available' ||
                              slot.type === 'empty') &&
                            openEditModal(dayData.id, slot.id)
                          "
                          class="pi pi-pencil absolute top-1 right-1 text-gray-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                          v-if="
                            slot.type === 'Available' || slot.type === 'empty'
                          "
                        ></i>
                      </template>
                    </td>
                  </template>
                </template>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <div class="flex flex-wrap -mx-4 mt-6">
        <div class="w-full md:w-1/2 px-4 mb-6 md:mb-0">
          <div class="bg-white dark:bg-gray-700 shadow-md rounded-lg">
            <div class="bg-gray-200 dark:bg-gray-600 px-4 py-3 rounded-t-lg">
              <h5
                class="text-lg font-semibold text-gray-800 dark:text-gray-200"
              >
                Faculty Members
              </h5>
            </div>
            <div class="p-4">
              <ul class="list-disc pl-5 text-gray-700 dark:text-gray-300">
                <li v-if="routineTeachers.length === 0">
                  No faculty members found in this routine.
                </li>
                <li
                  v-for="teacher in routineTeachers"
                  :key="teacher.code || teacher.teacher_code"
                >
                  {{ teacher.teacher_code || teacher.code }} -
                  {{ teacher.first_name }} {{ teacher.last_name }}
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div class="w-full md:w-1/2 px-4">
          <div class="bg-white dark:bg-gray-700 shadow-md rounded-lg">
            <div class="bg-gray-200 dark:bg-gray-600 px-4 py-3 rounded-t-lg">
              <h5
                class="text-lg font-semibold text-gray-800 dark:text-gray-200"
              >
                Course List
              </h5>
            </div>
            <div class="p-4">
              <ul class="list-disc pl-5 text-gray-700 dark:text-gray-300">
                <li v-if="routineCourses.length === 0">
                  No courses found in this routine.
                </li>
                <li
                  v-for="course in routineCourses"
                  :key="course.code || course.course_code"
                >
                  {{ course.course_code || course.code }} - {{ course.name }}
                  <span
                    v-if="course.teachers && course.teachers.length > 0"
                    class="text-gray-500 text-sm italic"
                  >
                    ({{
                      course.teachers
                        .map(
                          (t) =>
                            t.name || `${t.first_name} ${t.last_name || ""}`,
                        )
                        .join(", ")
                    }})
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <Dialog
    v-model:visible="isEditModalVisible"
    modal
    header="Edit Room"
    :style="{ width: '350px' }"
    @hide="closeEditModal"
  >
    <div class="p-fluid">
      <div class="field mb-4">
        <label for="room" class="font-bold block mb-2">Room</label>
        <Select
          id="room"
          v-model="editedSlot.room"
          :options="classrooms"
          optionLabel="name"
          optionValue="code"
          placeholder="Select a Room"
          class="w-full"
          @change="roomError = ''"
          filter
          filterPlaceholder="Search by code or name"
          :filterFields="['name', 'code', 'room_number']"
          :loading="loadingClassrooms"
          optionDisabled="disabled"
        >
          <template #option="slotProps">
            <div class="flex flex-col">
              <span>{{ slotProps.option.name }}</span>
              <small
                :class="{
                  'text-green-800':
                    slotProps.option.status_availability === 'Available',
                  'text-red-800':
                    slotProps.option.status_availability !== 'Available',
                }"
                >{{ slotProps.option.status_availability }}</small
              >
            </div>
          </template>
        </Select>
        <Message v-if="roomError" severity="error" variant="simple">{{
          roomError
        }}</Message>
      </div>
    </div>
    <template #footer>
      <Button
        label="Cancel"
        icon="pi pi-times"
        class="p-button-text"
        @click="closeEditModal"
      />
      <Button label="Save" icon="pi pi-check" @click="saveEditedSlot" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useRoutineStore } from "../stores/routine";
import { useOrgStore } from "../stores/org";
import Dialog from "primevue/dialog";
import Select from "primevue/select";
import Button from "primevue/button";
import Message from "primevue/message";
import Toast from "primevue/toast";
import { useToast } from "primevue/usetoast";
import apiClient from "../axios";

const isEditModalVisible = ref(false);
const editedSlot = ref(null);
const currentDayIndex = ref(null);
const currentTimeslotId = ref(null);
const loadingClassrooms = ref(false);
const slotToEdit = ref(null);

const routineStore = useRoutineStore();
const orgStore = useOrgStore();
const route = useRoute();
const router = useRouter();
const toast = useToast();
const routineSlug = route.params.slug;

const roomError = ref("");
const routineData = ref([]);
const routineCourses = ref([]);
const routineTeachers = ref([]);

const extractCoursesAndTeachers = () => {
  const courses = new Map();
  const teachers = new Map();

  routineData.value.days?.forEach((day) => {
    day.slots.forEach((slot) => {
      const courseCode = slot.course?.course_code || slot.course?.code;
      if (slot.course && courseCode) {
        courses.set(courseCode, slot.course);
      }
      const teacherCode = slot.teacher?.teacher_code || slot.teacher?.code;
      if (slot.teacher && teacherCode) {
        teachers.set(teacherCode, slot.teacher);
      }
    });
  });

  routineCourses.value = Array.from(courses.values());
  routineTeachers.value = Array.from(teachers.values());
};

const departmentName = computed(() => {
  return routineData.value.department?.department_name || "Department Name";
});

const organizationName = computed(() => {
  return (
    routineStore.routineData?.organization?.name ||
    "Ahsania Mission University of Science & Technology"
  );
});

const routineSubtitle = computed(() => {
  if (!routineData.value) return "";
  const batchName = routineData.value.batch?.batch_name || "";
  const yearTitle = routineData.value.year?.title || "";
  const semesterTitle = routineData.value.semester?.code || "";

  if (batchName && yearTitle && semesterTitle) {
    return `(${batchName}, ${yearTitle}, ${semesterTitle})`;
  }
  return "";
});

const effectiveDate = computed(() => {
  if (routineStore.routineData?.effective_from) {
    return `(Effective from ${routineStore.routineData.effective_from})`;
  }
  return "";
});

const semesterCodeRoutineYear = computed(() => {
  if (!routineStore.routineData) return "Fall-2025";
  const semesterCode = routineStore.routineData.semester?.title || "";
  const routineYear = routineStore.routineData.routine_year || "";

  if (semesterCode && routineYear) {
    return `${semesterCode}-${routineYear}`;
  }
  return "Fall-2025"; // Fallback to original if data not available
});

const days = ref([]);
const timeslots = ref([]);

const slotColspan = (daySlots) => {
  if (!daySlots || !Array.isArray(daySlots)) return;
  let i = 0;
  while (i < daySlots.length) {
    if (daySlots[i].type === "hidden") {
      i++;
      continue;
    }
    let remainingColspan = 0;
    let tempColspan = 0;
    let colspan = daySlots[i].colspan || 1;

    // Prevent colspan from spanning over a break
    if (colspan > 1) {
      for (let j = 1; j < colspan; j++) {
        if (
          i + j < daySlots.length &&
          (daySlots[i + j].type === "break" || daySlots[i + j].type === "lunch")
        ) {
          daySlots[i].colspan = j;
          remainingColspan = j - colspan;
          tempColspan = colspan - j;
          j = j + 1;
          daySlots[i + j] = {
            ...daySlots[i],
            colspan: tempColspan,
            type: "Available",
            slotIndex: daySlots[i + j]?.slotIndex || null,
            id: daySlots[i + j]?.id || null,
            start_time: daySlots[i + j]?.start_time || null,
            end_time: daySlots[i + j]?.end_time || null,
            edit: false,
          };
          if (daySlots[i + j + 1] && tempColspan > 1) {
            daySlots[i + j + 1] = { ...daySlots[i + j + 1], type: "hidden" };
          }
          continue;
        }
        if (i + j < daySlots.length) {
          if (daySlots[i + j].type) {
            daySlots[i + j].type = "hidden";
          }
        }
      }
    }

    i += colspan;
  }
};

const initializeRoutineData = () => {
  const routineHead = ref({
    department: routineStore.routineData?.department || null,
    year: routineStore.routineData?.year || null,
    batch: routineStore.routineData?.batch || null,
    semester: routineStore.routineData?.semester || null,
  });
  const routine = routineStore.routineData;
  const initialRoutineD = days.value
    .map((day, dayIndex) => {
      if (!day) return null;
      const daySlots = timeslots.value.map((timeslot, timeslotIndex) => {
        const course =
          routine.routine_data?.find(
            (r) =>
              parseInt(r.timeslot?.id || r.time_slot) ===
                parseInt(timeslot.id || timeslot.timeslot_id) &&
              parseInt(r.day?.id || r.day_of_week) === parseInt(day.id),
          )?.course || null;
        return {
          slotIndex: timeslot.slot_name,
          type:
            timeslot.status === "Break"
              ? timeslot.slot_name.includes("Lunch")
                ? "lunch"
                : "break"
              : timeslot.status,
          content: timeslot.status === "Break" ? timeslot.slot_name : "",
          course: course || null,
          teacher:
            routine.routine_data?.find(
              (r) =>
                parseInt(r.timeslot?.id || r.time_slot) ===
                  parseInt(timeslot.id || timeslot.timeslot_id) &&
                parseInt(r.day?.id || r.day_of_week) === parseInt(day.id),
            )?.teacher || null,
          room:
            routine.routine_data?.find(
              (r) =>
                parseInt(r.timeslot?.id || r.time_slot) ===
                  parseInt(timeslot.id || timeslot.timeslot_id) &&
                parseInt(r.day?.id || r.day_of_week) === parseInt(day.id),
            )?.room || null,
          colspan: parseInt(course?.credit_hours || 1),
          edit: course !== null,
          id: timeslot.id || timeslot.timeslot_id,
          start_time: timeslot.start_time,
          end_time: timeslot.end_time,
        };
      });
      slotColspan(daySlots);
      return {
        day: day.name,
        status: day.status,
        id: day.id,
        slots: daySlots,
      };
    })
    .filter((day) => day !== null);
  routineData.value = {
    ...routineHead.value,
    days: initialRoutineD,
  };
  extractCoursesAndTeachers();
};

const classrooms = ref([
  { name: "Room - 201", code: "201" },
  { name: "Room - 202", code: "202" },
  { name: "Room - 204", code: "204" },
  { name: "Room - 301", code: "301" },
  { name: "Room - 305", code: "305" },
  { name: "Room - 402", code: "402" },
]);

const fetchClassrooms = async (dayId, timeslotId) => {
  loadingClassrooms.value = true;
  try {
    const response = await apiClient.post(
      "/classrooms/get_classrooms_for_routine/",
      {
        day_of_week: dayId,
        timeslot: timeslotId,
      },
    );
    classrooms.value = response.data.map((room) => ({
      name: "Room - " + room.room_number,
      code: room.classroom_id,
      room_number: room.room_number,
      status_availability: room.status_availability,
      disabled:
        room.status_availability !== "Available" &&
        slotToEdit.value.room?.classroom_id !== room.classroom_id,
    }));
  } catch (error) {
    console.error("Error fetching classrooms:", error);
  } finally {
    loadingClassrooms.value = false;
  }
};

const openEditModal = async (dayId, timeslotId) => {
  currentDayIndex.value = dayId;
  currentTimeslotId.value = timeslotId;
  const dayData = routineData.value.days.find((day) => day.id === dayId);
  if (!dayData) {
    console.error("Error: dayData not found.");
    return;
  }
  slotToEdit.value = dayData.slots.find((slot) => slot.id === timeslotId);
  await fetchClassrooms(dayId, timeslotId);
  editedSlot.value = {
    room: slotToEdit.value.room?.classroom_id || slotToEdit.value.room || null,
  };
  isEditModalVisible.value = true;
};

const saveEditedSlot = async () => {
  roomError.value = "";

  let hasError = false;
  if (!editedSlot.value.room) {
    roomError.value = "Room is required.";
    hasError = true;
  }

  if (hasError) {
    return;
  }

  if (currentDayIndex.value === null || currentTimeslotId.value === null) {
    console.error("Error: currentDayIndex or currentTimeslotId is null.");
    return;
  }

  const dayData = routineData.value.days.find(
    (day) => day.id === currentDayIndex.value,
  );
  const slot = dayData.slots.find((s) => s.id === currentTimeslotId.value);

  if (!dayData || !slot) {
    console.error("Error: dayData or slot not found.");
    return;
  }

  try {
    const response = await apiClient.put("/routine-data/update_room/", {
      day_of_week: dayData.id,
      time_slot: slot.id,
      room: editedSlot.value.room,
      routine: routineStore.routineData.slug,
    });

    const selectedRoom = classrooms.value.find(
      (r) => r.code === editedSlot.value.room,
    );
    slot.room = selectedRoom
      ? { room_number: selectedRoom.room_number, name: selectedRoom.name }
      : editedSlot.value.room;

    // Get next available slot using index of day and slots
    const currentSlotIndex = dayData.slots.findIndex((s) => s.id === slot.id);
    const nextSlot = dayData.slots.find(
      (s, index) => index > currentSlotIndex && s.type === "Available",
    );
    if (nextSlot) {
      nextSlot.room = selectedRoom
        ? { room_number: selectedRoom.room_number, name: selectedRoom.name }
        : editedSlot.value.room;
    }
    isEditModalVisible.value = false;
    editedSlot.value = null;
    currentDayIndex.value = null;
    currentTimeslotId.value = null;
    clearErrors();
    toast.add({
      severity: "success",
      summary: "Success",
      detail: "Room updated successfully.",
      life: 3000,
    });
  } catch (error) {
    if (error.response && error.response.data) {
      const backendErrors = error.response.data;
      if (backendErrors.error) {
        roomError.value = backendErrors.error;
      } else {
        for (const field in backendErrors) {
          if (Object.hasOwnProperty.call(backendErrors, field)) {
            const messages = Array.isArray(backendErrors[field])
              ? backendErrors[field].join(", ")
              : backendErrors[field];
            if (field === "room") {
              roomError.value = messages;
            }
          }
        }
      }
    } else {
      console.error("An unexpected error occurred:", error);
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "An unexpected error occurred while updating the room.",
        life: 3000,
      });
    }
  }
};

const clearErrors = () => {
  roomError.value = "";
};

const closeEditModal = () => {
  isEditModalVisible.value = false;
  editedSlot.value = null;
  currentDayIndex.value = null;
  currentTimeslotId.value = null;
  clearErrors();
};

const fetchStaticData = async () => {
  try {
    const [daysResponse, timeslotsResponse] = await Promise.all([
      apiClient.get("/routines/days/"),
      apiClient.get("/routines/timeslots/"),
    ]);
    days.value = daysResponse.data;
    timeslots.value = timeslotsResponse.data;
  } catch (error) {
    console.error("Error fetching static data:", error);
  }
};

const fetchRoutine = async () => {
  try {
    const routineResponse = await apiClient.get(`/routines/${routineSlug}`);
    routineStore.setRoutineData(routineResponse.data);
    initializeRoutineData();
  } catch (error) {
    console.error("Error fetching data:", error);
  }
};

const viewRoutine = (slug) => {
  router.push({ name: "RoutineView", params: { slug } });
};

const editRoutine = (slug) => {
  router.push({ name: "RoutineEdit", params: { slug } });
};

onMounted(async () => {
  await fetchStaticData();
  if (
    !routineStore.routineData ||
    (Array.isArray(routineStore.routineData) &&
      routineStore.routineData.length === 0)
  ) {
    fetchRoutine();
  } else {
    initializeRoutineData();
  }
});
</script>
