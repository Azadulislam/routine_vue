<template>
  <div class="container mx-auto py-4">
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
              {{
                routineData.department?.department_name ||
                "Department of Computer Science and Engineering"
              }}
            </h3>
            <p class="text-gray-600 dark:text-gray-400">
              Class Routine {{ semesterCodeRoutineYear }} {{ routineSubtitle }}
            </p>
            <p class="text-gray-500 dark:text-gray-500 text-sm">
              {{ effectiveDate }}
            </p>
          </div>
          <div class="flex gap-2 absolute right-0" v-if="routine?.slug">
            <Button
              icon="pi pi-pencil"
              label="Edit Routine"
              class="p-button-warning"
              @click="editRoutine(routine.slug)"
            />
            <Button
              icon="pi pi-building"
              label="Edit Room"
              class="p-button-info"
              @click="editRoom(routine.slug)"
            />
            <Button
              icon="pi pi-print"
              label="Print"
              class="p-button-secondary"
              @click="generatePdf(routine.slug)"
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
                        'py-2 px-4 border border-gray-300': true,
                      }"
                    >
                      <div v-if="slot.type === 'Available'">
                        {{ slot.course?.course_code || slot.course?.code || ""
                        }}<br />
                        {{ slot.teacher?.teacher_code || slot.teacher?.code || "" }}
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
                  <span v-if="course.teachers && course.teachers.length > 0" class="text-gray-500 text-sm italic">
                    ({{ course.teachers.map(t => t.name || `${t.first_name} ${t.last_name || ''}`).join(', ') }})
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useRoutineStore } from "../stores/routine";
import { useOrgStore } from "../stores/org";
import Button from "primevue/button";
import apiClient from "../axios";

const route = useRoute();
const router = useRouter();
const routineStore = useRoutineStore();
const orgStore = useOrgStore();
const routineSlug = route.params.slug;
const filterType = route.query.teacher
  ? "teacher"
  : route.query.department
    ? "department"
    : route.query.classroom
      ? "classroom"
      : route.query.batch
        ? "batch"
        : null;
const filterValue =
  route.query.teacher ||
  route.query.department ||
  route.query.classroom ||
  route.query.batch;

const routineData = ref({});
const routine = ref(null);
const loading = ref(false);
const days = ref([]);
const timeslots = ref([]);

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
  const apiData = routine.value;
  if (!apiData) {
    routineData.value = { days: [] };
    return;
  }

  const initialRoutineD = days.value
    .map((day, dayIndex) => {
      if (!day) return null;
      const daySlots = timeslots.value.map((timeslot, timeslotIndex) => {
        const entry = apiData.routine_data?.find(
          (r) =>
            parseInt(r.timeslot?.id || r.time_slot) ===
              parseInt(timeslot.id || timeslot.timeslot_id) &&
            parseInt(r.day?.id || r.day_of_week) === parseInt(day.id),
        );
        const course = entry?.course || null;
        return {
          slotIndex: timeslot.slot_name,
          type: entry
            ? "Available"
            : timeslot.status === "Break"
              ? timeslot.slot_name.includes("Lunch")
                ? "lunch"
                : "break"
              : "empty",
          content: timeslot.status === "Break" ? timeslot.slot_name : "",
          course: course,
          teacher: entry?.teacher || null,
          room: entry?.room || null,
          colspan: parseInt(course?.credit_hours || 1),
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
    department: apiData.department,
    year: apiData.year,
    batch: apiData.batch,
    semester: apiData.semester,
    days: initialRoutineD,
  };

  extractCoursesAndTeachers();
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
  loading.value = true;
  try {
    // If we have a routine slug, fetch the routine directly
    if (routineSlug) {
      const response = await apiClient.get(`/routines/${routineSlug}/`);
      routine.value = response.data;
      routineStore.setRoutineData(response.data);
      initializeRoutineData();
      return;
    }

    // Otherwise, use filtered approach
    if (!filterType || !filterValue) {
      routine.value = null;
      initializeRoutineData();
      return;
    }

    const response = await apiClient.get(
      `/routine-data/filtered/?${filterType}=${filterValue}`,
    );
    const routineDataList = response.data;

    if (routineDataList.length === 0) {
      routine.value = null;
      initializeRoutineData();
      return;
    }

    // Group the routine data by routine and take the first one
    const firstRoutineData = routineDataList[0];
    routine.value = {
      ...firstRoutineData.routine,
      routine_data: routineDataList,
    };
    routineStore.setRoutineData(routine.value);
    initializeRoutineData();
  } catch (error) {
    console.error("Error fetching routine:", error);
  } finally {
    loading.value = false;
  }
};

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

const semesterCodeRoutineYear = computed(() => {
  if (!routine.value) return "Fall-2025";
  const semesterCode = routine.value.semester?.title || "";
  const routineYear = routine.value.routine_year || "";

  if (semesterCode && routineYear) {
    return `${semesterCode}-${routineYear}`;
  }
  return "Fall-2025"; // Fallback to original if data not available
});

const effectiveDate = computed(() => {
  if (routine.value?.effective_from) {
    return `(Effective from ${routine.value.effective_from})`;
  }
  return "";
});

const editRoutine = (slug) => {
  router.push({ name: "RoutineEdit", params: { slug } });
};

const editRoom = (slug) => {
  router.push({ name: "RoomEdit", params: { slug } });
};

const generatePdf = async (slug) => {
  try {
    const response = await apiClient.get(`/routines/${slug}/generate_pdf/`, {
      responseType: "blob", // Important for handling binary data like PDF
    });

    // Create a blob URL for the PDF
    const fileURL = window.URL.createObjectURL(
      new Blob([response.data], { type: "application/pdf" }),
    );

    // Open the PDF in a new tab
    window.open(fileURL, "_blank");

    // Clean up the blob URL after a short delay
    setTimeout(() => window.URL.revokeObjectURL(fileURL), 100);
  } catch (error) {
    console.error("Error generating PDF:", error);
    // Optionally, show a toast message to the user
    // toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to generate PDF.', life: 3000 });
  }
};

onMounted(async () => {
  await fetchStaticData();
  fetchRoutine();
});
</script>
