<template>
  <div class="routine-display">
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
              Class Routine {{ semesterCodeRoutineYear }}
              {{ routineSubtitle }}
            </p>
            <p
              v-if="effectiveDate"
              class="text-gray-500 dark:text-gray-500 text-sm"
            >
              {{ effectiveDate }}
            </p>
          </div>
          <div v-if="showActions" class="flex gap-2 absolute right-0">
            <slot name="actions"></slot>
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
                :key="timeslot.timeslot_id || timeslot.id"
                class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                {{ timeslot.slot_name || `Slot ${timeslot.id}` }}
              </th>
            </tr>
            <tr class="bg-gray-100 dark:bg-gray-700">
              <th
                v-for="timeslot in timeslots"
                :key="timeslot.timeslot_id || timeslot.id"
                class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                {{ formatTime(timeslot.start_time) }}-{{
                  formatTime(timeslot.end_time)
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
                        'relative group text-center':
                          slot.type === 'Available' || slot.type === 'empty',
                        'py-2 px-4 border border-gray-300': true,
                        'hover:bg-gray-50 dark:hover:bg-gray-700':
                          allowDragAndDrop &&
                          (slot.type === 'Available' || slot.type === 'empty'),
                      }"
                      @dragover="onDragOver($event)"
                      @drop="onDrop($event, dayData.id, slot.id)"
                    >
                      <div
                        v-if="slot.type === 'Available'"
                        :draggable="allowDragAndDrop"
                        @dragstart="
                          onDragStart($event, dayData.id, slot.id, slot)
                        "
                        :class="{ 'cursor-move': allowDragAndDrop }"
                      >
                        {{ slot.course?.course_code || slot.course?.code || ""
                        }}<br />
                        {{
                          slot.teacher?.teacher_code || slot.teacher?.code || ""
                        }}
                        <br />
                        <template v-if="slot.room">
                          Room - {{ slot.room?.room_number || slot.room }}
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
                      <div
                        v-else-if="slot.type === 'empty'"
                        class="h-full w-full min-h-[40px]"
                      >
                        <!-- Empty slot content -->
                      </div>
                      <template v-if="allowEditing">
                        <i
                          @click="
                            (slot.type === 'Available' ||
                              slot.type === 'empty') &&
                            $emit('edit-slot', { dayData, slot })
                          "
                          class="pi pi-pencil absolute top-1 right-1 text-gray-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                          v-if="
                            slot.type === 'Available' || slot.type === 'empty'
                          "
                        ></i>
                        <i
                          class="pi pi-trash absolute top-1 right-6 text-red-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
                          v-if="slot.course || slot.teacher || slot.room"
                          @click.stop="$emit('delete-slot', { dayData, slot })"
                        ></i>
                      </template>
                      <slot
                        v-if="allowEditing"
                        name="slot-actions"
                        :day-data="dayData"
                        :slot="slot"
                      ></slot>
                    </td>
                  </template>
                </template>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <div v-if="showDetails" class="flex flex-wrap -mx-4 mt-6">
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
                <li v-if="teachers.length === 0">
                  No faculty members found in this routine.
                </li>
                <li
                  v-for="teacher in teachers"
                  :key="teacher.code || teacher.teacher_code"
                >
                  {{ teacher.teacher_code || teacher.code }} -
                  {{ teacher.first_name || "" }} {{ teacher.last_name || "" }}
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
                <li v-if="courses.length === 0">
                  No courses found in this routine.
                </li>
                <li
                  v-for="course in courses"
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
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  // Routine data structure
  routineData: {
    type: Object,
    required: true,
  },
  // Timeslots array
  timeslots: {
    type: Array,
    required: true,
  },
  // Courses array
  courses: {
    type: Array,
    default: () => [],
  },
  // Teachers array
  teachers: {
    type: Array,
    default: () => [],
  },
  // Organization name
  organizationName: {
    type: String,
    default: "Organization",
  },
  // Show action buttons
  showActions: {
    type: Boolean,
    default: false,
  },
  // Show course/teacher details section
  showDetails: {
    type: Boolean,
    default: true,
  },
  // Allow editing slots (show edit icons)
  allowEditing: {
    type: Boolean,
    default: false,
  },
  // Allow drag and drop
  allowDragAndDrop: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["drop"]);

const departmentName = computed(() => {
  return props.routineData?.department?.department_name || "Department Name";
});

const onDragStart = (event, dayId, slotId, slot) => {
  if (!props.allowDragAndDrop) return;
  if (slot && (slot.course || slot.teacher)) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData(
      "text/plain",
      JSON.stringify({ dayId, slotId, slot }),
    );
  } else {
    event.preventDefault();
  }
};

const onDragOver = (event) => {
  if (!props.allowDragAndDrop) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
};

const onDrop = (event, targetDayId, targetSlotId) => {
  if (!props.allowDragAndDrop) return;
  event.preventDefault();
  const data = event.dataTransfer.getData("text/plain");
  if (!data) return;

  const sourceData = JSON.parse(data);
  emit("drop", {
    source: {
      dayId: sourceData.dayId,
      slotId: sourceData.slotId,
      slot: sourceData.slot,
    },
    target: {
      dayId: targetDayId,
      slotId: targetSlotId,
    },
  });
};

const routineSubtitle = computed(() => {
  if (!props.routineData) return "";
  const batchName =
    props.routineData.batch?.batch_name || props.routineData.batch || "";
  const yearTitle =
    props.routineData.year?.title || props.routineData.year || "";
  const semesterTitle =
    props.routineData.semester?.code ||
    props.routineData.semester?.title ||
    props.routineData.semester ||
    "";

  if (batchName && yearTitle && semesterTitle) {
    return `(${batchName}, ${yearTitle}, ${semesterTitle})`;
  }
  return "";
});

const effectiveDate = computed(() => {
  if (props.routineData?.effective_from) {
    return `(Effective from ${props.routineData.effective_from})`;
  }
  return "";
});

const semesterCodeRoutineYear = computed(() => {
  if (!props.routineData) return "";
  const semesterCode =
    props.routineData.semester?.title || props.routineData.semester || "";
  const routineYear = props.routineData.routine_year || "";

  if (semesterCode && routineYear) {
    return `${semesterCode}-${routineYear}`;
  }
  return "";
});

/**
 * Format time string to HH:MM format
 */
const formatTime = (timeStr) => {
  if (!timeStr) return "";
  return timeStr.substring(0, 5);
};
</script>

<style scoped>
.routine-display {
  width: 100%;
}

.routineTable {
  border-collapse: collapse;
}

.day-time-cell {
  position: relative;
}

@media (max-width: 768px) {
  .day-text {
    display: inline;
  }

  .time-text {
    display: none;
  }
}
</style>
