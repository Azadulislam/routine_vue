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
              v-if="routineStore.appSettings.enable_image_processing"
              icon="pi pi-file-pdf"
              label="Add from PDF"
              class="p-button-primary"
              @click="openUploadDrawer"
            />
            <Button
              icon="pi pi-cog"
              label="Edit Routine Info"
              class="p-button-secondary"
              @click="openRoutineInfoModal"
            />
            <Button
              icon="pi pi-eye"
              label="View Routine"
              class="p-button-info"
              @click="viewRoutine(routineSlug)"
            />
            <Button
              icon="pi pi-building"
              label="Edit Room"
              class="p-button-secondary"
              @click="editRoom(routineSlug)"
            />
            <Button
              v-if="
                routineStore.routineData?.status?.slug ===
                  'published-routine' ||
                routineStore.routineData?.status?.slug === 'archived-routine'
              "
              icon="pi pi-copy"
              label="Duplicate"
              class="p-button-secondary"
              @click="openDuplicateModal"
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
                        'hover:bg-gray-50 dark:hover:bg-gray-700':
                          slot.type === 'Available' || slot.type === 'empty',
                      }"
                      @dragover="
                        (slot.type === 'Available' || slot.type === 'empty') &&
                        onDragOver($event)
                      "
                      @drop="
                        (slot.type === 'Available' || slot.type === 'empty') &&
                        onDrop($event, dayData.id, slot.id)
                      "
                    >
                      <div
                        v-if="slot.type === 'Available'"
                        draggable="true"
                        @dragstart="onDragStart($event, dayData.id, slot.id)"
                        class="cursor-move"
                      >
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
                      <div
                        v-else-if="slot.type === 'empty'"
                        class="h-full w-full min-h-[40px]"
                      >
                        <!-- Empty slot content -->
                      </div>
                      <i
                        @click="
                          (slot.type === 'Available' ||
                            slot.type === 'empty') &&
                          openEditModal(dayData.id, slot.id)
                        "
                        class="pi pi-pencil absolute top-1 right-1 text-gray-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        v-if="
                          (slot.type === 'Available' ||
                            slot.type === 'empty') &&
                          slot.edit
                        "
                      ></i>
                      <i
                        class="pi pi-trash absolute top-1 right-6 text-red-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
                        v-if="
                          (slot.course || slot.teacher || slot.room) &&
                          slot.edit
                        "
                        @click.stop="clearSlot(dayData.id, slot.id)"
                      ></i>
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
    header="Edit Slot"
    :style="{ width: '350px' }"
    @hide="closeEditModal"
  >
    <div class="p-fluid">
      <div class="field mb-4">
        <label for="course" class="font-bold block mb-2">Course</label>
        <Select
          id="course"
          v-model="editedSlot.course"
          :options="courses"
          optionLabel="name"
          optionValue="code"
          placeholder="Select a Course"
          class="w-full"
          @change="courseError = ''"
          :loading="loadingCourses"
          optionDisabled="disabled"
          filter
          filterPlaceholder="Search by code or name"
          :filterFields="['name', 'course_code']"
        >
          <template #option="slotProps">
            <div class="flex flex-col">
              <span>{{ slotProps.option.name }}</span>
              <small
                :class="{
                  'text-green-800': slotProps.option.status === 'Available',
                  'text-red-800': slotProps.option.status !== 'Available',
                }"
                >{{ slotProps.option.status }}</small
              >
            </div>
          </template>
        </Select>
        <Message v-if="courseError" severity="error" variant="simple">{{
          courseError
        }}</Message>
      </div>
      <div class="field mb-4">
        <label for="teacher" class="font-bold block mb-2">Teacher</label>
        <Select
          id="teacher"
          v-model="editedSlot.teacher"
          :options="teachers"
          optionLabel="name"
          optionValue="code"
          placeholder="Select a Teacher"
          class="w-full"
          @change="teacherError = ''"
          optionDisabled="disabled"
          filter
          filterPlaceholder="Search by code or name"
          :filterFields="['name', 'teacher_code']"
        >
          <template #option="slotProps">
            <div class="flex flex-col">
              <span>{{ slotProps.option.name }}</span>
              <small
                :class="{
                  'text-green-800':
                    slotProps.option.availability === 'Available',
                  'text-red-800': slotProps.option.availability !== 'Available',
                }"
                >{{ slotProps.option.availability }}</small
              >
            </div>
          </template>
        </Select>
        <Message v-if="teacherError" severity="error" variant="simple">{{
          teacherError
        }}</Message>
      </div>
      <div class="field mb-4">
        <label for="slot_count" class="font-bold block mb-2"
          >Number of Slots</label
        >
        <InputText
          id="slot_count"
          v-model="editedSlot.slot_count"
          type="number"
          class="w-full"
          min="1"
        />
        <small class="text-gray-500"
          >Enter the number of slots this class will span (rowspan).</small
        >
      </div>
      <!-- New general error message -->
      <Message v-if="generalError" severity="error" variant="simple">{{
        generalError
      }}</Message>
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

  <Dialog
    v-model:visible="isRoutineInfoModalVisible"
    modal
    header="Edit Routine Information"
    :style="{ width: '500px' }"
    @hide="closeRoutineInfoModal"
  >
    <div class="p-fluid">
      <div class="field mb-4">
        <label for="department" class="font-bold block mb-2">Department</label>
        <Select
          id="department"
          v-model="editedRoutineInfo.department"
          :options="departments"
          optionLabel="name"
          optionValue="code"
          placeholder="Select a Department"
          class="w-full"
          @change="departmentError = ''"
          filter
          filterPlaceholder="Search by name"
        />
        <Message v-if="departmentError" severity="error" variant="simple">{{
          departmentError
        }}</Message>
      </div>
      <div class="field mb-4">
        <label for="batch" class="font-bold block mb-2">Batch</label>
        <Select
          id="batch"
          v-model="editedRoutineInfo.batch"
          :options="batches"
          optionLabel="name"
          optionValue="id"
          placeholder="Select a Batch"
          class="w-full"
          @change="batchError = ''"
          filter
          filterPlaceholder="Search by name"
        />
        <Message v-if="batchError" severity="error" variant="simple">{{
          batchError
        }}</Message>
      </div>
      <div class="field mb-4">
        <label for="year" class="font-bold block mb-2">Year</label>
        <Select
          id="year"
          v-model="editedRoutineInfo.year"
          :options="years"
          optionLabel="name"
          optionValue="code"
          placeholder="Select a Year"
          class="w-full"
          @change="yearError = ''"
          filter
          filterPlaceholder="Search by name"
        />
        <Message v-if="yearError" severity="error" variant="simple">{{
          yearError
        }}</Message>
      </div>
      <div class="field mb-4">
        <label for="semester" class="font-bold block mb-2">Semester</label>
        <Select
          id="semester"
          v-model="editedRoutineInfo.semester"
          :options="semesters"
          optionLabel="name"
          optionValue="code"
          placeholder="Select a Semester"
          class="w-full"
          @change="semesterError = ''"
          filter
          filterPlaceholder="Search by name"
        />
        <Message v-if="semesterError" severity="error" variant="simple">{{
          semesterError
        }}</Message>
      </div>
      <div class="field mb-4">
        <label for="effective_from" class="font-bold block mb-2"
          >Effective From</label
        >
        <DatePicker
          id="effective_from"
          v-model="editedRoutineInfo.effective_from"
          class="w-full"
          dateFormat="yy-mm-dd"
          @change="effectiveFromError = ''"
        />
        <Message v-if="effectiveFromError" severity="error" variant="simple">{{
          effectiveFromError
        }}</Message>
      </div>
      <div class="field mb-4">
        <label for="routine_year" class="font-bold block mb-2"
          >Routine Year</label
        >
        <InputText
          id="routine_year"
          v-model="editedRoutineInfo.routine_year"
          class="w-full"
          @change="routineYearError = ''"
        />
        <Message v-if="routineYearError" severity="error" variant="simple">{{
          routineYearError
        }}</Message>
      </div>
    </div>
    <template #footer>
      <Button
        label="Cancel"
        icon="pi pi-times"
        class="p-button-text"
        @click="closeRoutineInfoModal"
      />
      <Button label="Save" icon="pi pi-check" @click="saveRoutineInfo" />
    </template>
  </Dialog>

  <!-- Upload Routine Drawer -->
  <Drawer
    v-if="routineStore.appSettings.enable_image_processing"
    v-model:visible="isUploadDrawerVisible"
    header="Upload Routine Image/PDF"
    position="right"
    :modal="true"
    :style="{ width: '30vw' }"
    class="!w-full md:!w-80 lg:!w-[30rem]"
  >
    <div class="p-fluid">
      <div class="field mb-4">
        <label class="font-bold block mb-2">Select File (Image or PDF)</label>
        <FileUpload
          mode="basic"
          name="file"
          accept="image/*,application/pdf"
          :maxFileSize="5000000"
          @select="onFileSelect"
          class="w-full"
        />
      </div>
      <div class="flex justify-end mt-4">
        <Button
          label="Process File"
          icon="pi pi-cog"
          @click="processFile"
          :loading="isProcessing"
          :disabled="!uploadFile"
        />
      </div>
      <div v-if="isProcessing" class="mt-4">
        <ProgressBar mode="indeterminate" style="height: 6px"></ProgressBar>
        <p class="text-sm text-center mt-2 text-gray-600 dark:text-gray-400">
          Processing routine... this may take a moment.
        </p>
      </div>

      <!-- Drafts List -->
      <div v-if="processedDrafts.length > 0" class="mt-8">
        <h3 class="text-lg font-bold mb-4 border-b pb-2">Processed Drafts</h3>
        <div class="space-y-3">
          <div
            v-for="(draft, index) in processedDrafts"
            :key="draft.id"
            class="p-3 border rounded-lg bg-gray-50 dark:bg-gray-800 flex justify-between items-center"
          >
            <div class="flex-1 min-w-0 mr-4">
              <p class="font-medium truncate text-gray-900 dark:text-gray-100">
                {{ draft.name }}
              </p>
              <p class="text-xs text-gray-500">
                {{ new Date(draft.timestamp).toLocaleString() }}
              </p>
              <span
                class="inline-block px-2 py-0.5 text-[10px] font-bold bg-yellow-100 text-yellow-800 rounded uppercase mt-1"
              >
                {{ draft.status }}
              </span>
            </div>
            <div class="flex gap-2">
              <Button
                icon="pi pi-eye"
                class="p-button-rounded p-button-text p-button-sm"
                title="Preview"
                @click="previewDraft(draft)"
              />
              <Button
                icon="pi pi-trash"
                class="p-button-rounded p-button-text p-button-danger p-button-sm"
                title="Delete"
                @click="deleteDraft(index)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </Drawer>

  <!-- Processed Routine Preview Modal -->
  <Dialog
    v-model:visible="showProcessedRoutine"
    modal
    header="Processed Routine Preview"
    :style="{ width: '90vw', height: '90vh' }"
    :maximizable="true"
    @hide="closeProcessedRoutineModal"
  >
    <RoutineDisplay
      v-if="processedRoutine"
      :routine-data="processedRoutine"
      :timeslots="processedTimeslots"
      :courses="processedCourses"
      :teachers="processedTeachers"
      :organization-name="organizationName"
      :show-details="true"
      :allow-editing="true"
      :allow-drag-and-drop="true"
      @drop="onProcessedRoutineDrop"
      @edit-slot="onProcessedRoutineEdit"
      @delete-slot="onProcessedRoutineDelete"
    />
    <template #footer>
      <Button
        label="Cancel"
        icon="pi pi-times"
        class="p-button-text"
        @click="closeProcessedRoutineModal"
      />
      <Button
        label="Approve & Apply"
        icon="pi pi-check"
        class="p-button-success"
        @click="approveProcessedRoutine"
        :loading="isProcessing"
      />
    </template>
  </Dialog>

  <Dialog
    v-model:visible="duplicateDialogVisible"
    header="Duplicate Routine"
    :modal="true"
    class="!w-full md:!w-80 lg:!w-[30rem]"
  >
    <div class="p-fluid">
      <div class="field mb-4">
        <label for="newRoutineName" class="font-bold block mb-2"
          >New Routine Name</label
        >
        <InputText
          id="newRoutineName"
          v-model="newRoutineName"
          type="text"
          class="w-full"
          placeholder="Enter new routine name"
        />
      </div>
    </div>
    <template #footer>
      <Button
        label="Cancel"
        icon="pi pi-times"
        @click="duplicateDialogVisible = false"
        class="p-button-text"
      />
      <Button
        label="Duplicate"
        icon="pi pi-check"
        @click="handleDuplicate"
        :loading="duplicating"
      />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, onMounted, watch, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useRoutineStore } from "../stores/routine";
import { useOrgStore } from "../stores/org";
import Dialog from "primevue/dialog";
import Select from "primevue/select";
import Button from "primevue/button";
import Message from "primevue/message";
import Toast from "primevue/toast";
import DatePicker from "primevue/datepicker";
import InputText from "primevue/inputtext";
import Drawer from "primevue/drawer";
import ProgressBar from "primevue/progressbar";
import FileUpload from "primevue/fileupload";
import RoutineDisplay from "../components/RoutineDisplay.vue";
import { useRoutineTable } from "../composables/useRoutineTable";
import { useToast } from "primevue/usetoast";
import apiClient from "../axios";

const isEditModalVisible = ref(false);
const isRoutineInfoModalVisible = ref(false);
const duplicateDialogVisible = ref(false);
const newRoutineName = ref("");
const duplicating = ref(false);

const openDuplicateModal = () => {
  const routine = routineStore.routineData;
  newRoutineName.value = `${routine.name} (Copy)`;
  duplicateDialogVisible.value = true;
};

const handleDuplicate = async () => {
  if (!newRoutineName.value.trim()) {
    return;
  }

  try {
    duplicating.value = true;
    const duplicatedRoutine = await routineStore.duplicateRoutine(
      routineSlug,
      newRoutineName.value,
    );
    duplicateDialogVisible.value = false;
    toast.add({
      severity: "success",
      summary: "Success",
      detail: "Routine duplicated successfully.",
      life: 3000,
    });
    // Redirect to the new routine's edit page
    router.push({
      name: "RoutineEdit",
      params: { slug: duplicatedRoutine.slug },
    });
    // Since we're on the same component but with a different slug,
    // we might need to manually trigger a fetch or rely on onMounted if the router handles it.
    // In many Vue setups, changing the slug param will reuse the component.
  } catch (err) {
    console.error("Error duplicating routine:", err);
    toast.add({
      severity: "error",
      summary: "Error",
      detail: err.response?.data?.error || "Failed to duplicate routine.",
      life: 3000,
    });
  } finally {
    duplicating.value = false;
  }
};

const loadingCourses = ref(false);
const editedSlot = ref(null);
const editedRoutineInfo = ref({
  department: null,
  batch: null,
  year: null,
  semester: null,
});
const currentDayIndex = ref(null);
const currentTimeslotId = ref(null);
const isEditingProcessedRoutine = ref(false);

const routineStore = useRoutineStore();
// Initialize the store
const orgStore = useOrgStore();
const route = useRoute();
const router = useRouter();
const toast = useToast();
let routineSlug = route.params.slug; // Get slug from route

watch(
  () => route.params.slug,
  (newSlug) => {
    if (newSlug) {
      routineSlug = newSlug;
      fetchRoutine();
    }
  },
);

const courseError = ref("");
const teacherError = ref("");
const generalError = ref("");
const departmentError = ref("");
const batchError = ref("");
const yearError = ref("");
const semesterError = ref(null);
const effectiveFromError = ref(null);
const routineYearError = ref(null);
const routineData = ref([]);

// File Upload and Processing State
const isUploadDrawerVisible = ref(false);
const isProcessing = ref(false);
const uploadFile = ref(null);
const showProcessedRoutine = ref(false);
const processedRoutineData = ref(null);
const processedTimeslots = ref([]);
const processedDrafts = ref([]);

const saveDraftsToStorage = () => {
  localStorage.setItem("routine_drafts", JSON.stringify(processedDrafts.value));
};

const loadDraftsFromStorage = () => {
  const drafts = localStorage.getItem("routine_drafts");
  if (drafts) {
    processedDrafts.value = JSON.parse(drafts);
  }
};

const deleteDraft = (index) => {
  processedDrafts.value.splice(index, 1);
  saveDraftsToStorage();
  toast.add({
    severity: "info",
    summary: "Deleted",
    detail: "Draft removed from cache.",
    life: 3000,
  });
};

const {
  routineData: processedRoutine,
  routineCourses: processedCourses,
  routineTeachers: processedTeachers,
  initializeRoutine: initProcessedRoutine,
  populateRoutineFromExtractedData,
} = useRoutineTable();

const routineCourses = ref([]);
const routineTeachers = ref([]);

const departments = ref([]);
const batches = ref([]);
const years = ref([]);
const semesters = ref([]);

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
  if (!routineStore.routineData) return "";
  const semesterCode = routineStore.routineData.semester?.title || "";
  const routineYear = routineStore.routineData.routine_year || "";

  if (semesterCode && routineYear) {
    return `${semesterCode}-${routineYear}`;
  }
  return "Fall-2025"; // Fallback to original if data not available
});
const slotToEdit = ref(null);
const days = ref([]);
const timeslots = ref([]);
const courses = ref([]);

// Function to initialize routineData based on days and timeslots
const initializeRoutine = () => {
  const initialRoutineHead = ref({
    department: null,
    year: null,
    batch: null,
    semester: null,
  });
  const initialRoutine = days.value
    .map((day, dayIndex) => {
      if (!day) return null; // Defensive check
      const daySlots = timeslots.value.map((timeslot, timeslotIndex) => ({
        slotIndex: timeslot.slot_name, // Using slot_name as slotIndex for now
        type:
          timeslot.status === "Break"
            ? timeslot.slot_name.includes("Lunch")
              ? "lunch"
              : "break"
            : "empty",
        content: timeslot.status === "Break" ? timeslot.slot_name : "",
        course: null,
        teacher: null,
        room: null,
        edit: true,
        colspan: 1, // Default colspan
        id: timeslot.id, // Assign timeslot index as id
        start_time: timeslot.start_time,
        end_time: timeslot.end_time,
      }));
      return {
        day: day.name,
        status: day.status, // Add status here
        id: dayIndex, // Assign day index as id
        slots: daySlots,
      };
    })
    .filter((day) => day !== null); // Filter out null entries
  routineData.value = {
    ...initialRoutineHead.value,
    days: initialRoutine,
  };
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
      if (!day) return null; // Defensive check
      const daySlots = timeslots.value.map((timeslot, timeslotIndex) => {
        const routineEntry =
          routine.routine_data?.find(
            (r) =>
              parseInt(r.timeslot?.id || r.time_slot) ===
                parseInt(timeslot.id || timeslot.timeslot_id) &&
              parseInt(r.day?.id || r.day_of_week) === parseInt(day.id) &&
              parseInt(r.status?.slug) != "hidden-routine_data",
          ) || null;
        const course = routineEntry?.course || null;
        return {
          slotIndex: timeslot.slot_name, // Using slot_name as slotIndex for now
          type:
            timeslot.status === "Break"
              ? timeslot.slot_name.includes("Lunch")
                ? "lunch"
                : "break"
              : timeslot.status,
          content: timeslot.status === "Break" ? timeslot.slot_name : "",
          course: course,
          edit: true,
          teacher: routineEntry?.teacher || null,
          room: routineEntry?.room || null,
          status: routineEntry?.status || null,
          colspan: parseInt(course?.credit_hours || 1),
          id: timeslot.id || timeslot.timeslot_id, // Assign timeslot index as id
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
    .filter((day) => day !== null); // Filter out null entries
  routineData.value = {
    ...routineHead.value,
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

const teachers = ref([]);
const getCourse = async () => {
  loadingCourses.value = true;
  const routine = routineStore.routineData;
  if (routine && routine.department && routine.year && routine.semester) {
    try {
      const response = await apiClient.post(
        "/courses/get_courses_for_routine/",
        {
          department: routine.department.slug,
          year: routine.year.slug,
          semester: routine.semester.slug,
          timeslot: currentTimeslotId.value,
          day_of_week: currentDayIndex.value,
          routine_slug: routine.slug || routine.id,
        },
      );
      courses.value = response.data.map((course) => ({
        name: `${course.code} - ${course.name} - ${parseInt(
          course.credit_hours || 1,
        )}`,
        code: course.id,
        id: course.code,
        course_code: course.code,
        credit_hours: parseInt(course.credit_hours || 1),
        status: course.status,
        disabled:
          course.status !== "Available" &&
          slotToEdit.value.course?.id !== course.id,
        teachers: course.teachers,
      }));
      console.log(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.add({
        severity: "error",
        summary: "Error",
        detail: error.response.data.error,
        life: 3000,
      });
    } finally {
      loadingCourses.value = false;
    }
  } else {
    fetchRoutine();
    toast.add({
      severity: "warn",
      summary: "Warning",
      detail: "Routine not fully created. Cannot fetch courses.",
      life: 3000,
    });
    loadingCourses.value = false;
  }
};
watch(
  () => editedSlot.value?.course,
  (newCourseId) => {
    teachers.value = [];
    if (editedSlot.value) {
      editedSlot.value.teacher = null; // Reset teacher when course changes
    }
    if (newCourseId) {
      const selectedCourse = courses.value.find((c) => c.code === newCourseId);
      if (selectedCourse) {
        if (editedSlot.value) {
          editedSlot.value.slot_count = selectedCourse.credit_hours || 1;
        }
        if (selectedCourse.teachers) {
          teachers.value = selectedCourse.teachers.map((t) => ({
            name: `${t.first_name} ${t.last_name}`,
            code: t.slug,
            slug: t.code,
            teacher_code: t.code,
            status: t.status,
            availability: t.availability,
            disabled:
              t.availability !== "Available" &&
              (slotToEdit.value.teacher?.slug ||
                slotToEdit.value.teacher?.code ||
                slotToEdit.value.teacher) !== (t.slug || t.code),
          }));

          if (teachers.value.length === 1) {
            if (editedSlot.value) {
              editedSlot.value.teacher = teachers.value[0].code;
            }
          }
        }
      }
    }
  },
);

watch(
  () => editedRoutineInfo.value.effective_from,
  (newDate) => {
    if (newDate) {
      editedRoutineInfo.value.routine_year = new Date(newDate).getFullYear();
    }
  },
);

const openEditModal = async (dayId, timeslotId) => {
  currentDayIndex.value = dayId;
  currentTimeslotId.value = timeslotId;
  const dayData = routineData.value.days.find((day) => day.id === dayId);
  if (!dayData) {
    console.error("Error: dayData not found.");
    // Optionally, display a global error message to the user
    return;
  }
  slotToEdit.value = dayData.slots.find((slot) => slot.id === timeslotId);
  await getCourse();
  editedSlot.value = {
    course: slotToEdit.value.course?.id || slotToEdit.value.course,
    teacher: slotToEdit.value.teacher?.slug || slotToEdit.value.teacher,
    slot_count: slotToEdit.value.colspan || 1,
  };
  isEditModalVisible.value = true;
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
const saveEditedSlot = async () => {
  courseError.value = "";
  teacherError.value = "";

  let hasError = false;
  if (!editedSlot.value.course) {
    courseError.value = "Course is required.";
    hasError = true;
  }
  if (!editedSlot.value.teacher) {
    teacherError.value = "Teacher is required.";
    hasError = true;
  }
  if (hasError) {
    return;
  }
  // Ensure currentDayIndex.value and currentTimeslotId.value are valid before proceeding
  if (currentDayIndex.value === null || currentTimeslotId.value === null) {
    console.error("Error: currentDayIndex or currentTimeslotId is null.");
    // Optionally, display a global error message to the user
    return;
  }
  const dayData = routineData.value.days.find(
    (day) => day.id === currentDayIndex.value,
  );
  const slot = dayData.slots.find((s) => s.id === currentTimeslotId.value);
  console.log(slot);
  if (!dayData || !slot) {
    console.error("Error: dayData or slot not found.");
    // Optionally, display a global error message to the user
    return;
  }

  const selectedCourse = courses.value.find(
    (c) => c.code === editedSlot.value.course,
  );
  const currentSlotIndex = dayData.slots.indexOf(slot);
  const effectiveSlotCount = parseInt(editedSlot.value.slot_count || 1);

  if (effectiveSlotCount > 1) {
    const originalColspan = slot.colspan || 1;
    let availableSlots = 0;
    for (let i = 1; i < effectiveSlotCount; i++) {
      const nextSlotIndex = currentSlotIndex + i;
      if (nextSlotIndex >= dayData.slots.length) {
        generalError.value = `Course with ${effectiveSlotCount} slots exceeds the available time slots.`;
        return;
      }

      const nextSlot = dayData.slots[nextSlotIndex];
      if (nextSlot && nextSlot.type !== "break" && nextSlot.type !== "lunch") {
        if (nextSlot.course && nextSlot.course.id !== slot.course?.id) {
          generalError.value = `Next time slot is booked. Cannot save course with ${effectiveSlotCount} slots.`;
          return;
        }
        availableSlots++;
      }
    }
    if (availableSlots < effectiveSlotCount - 1) {
      generalError.value = `Not enough available slots for course with ${effectiveSlotCount} slots.`;
      return;
    }
  }

  if (isEditingProcessedRoutine.value) {
    // Handle local preview edit
    const selectedCourseData = courses.value.find(
      (c) => c.code === editedSlot.value.course,
    );
    const selectedTeacherData = teachers.value.find(
      (t) => t.code === editedSlot.value.teacher,
    );

    // Update UI structure
    slot.course = {
      id: selectedCourseData.code,
      code: selectedCourseData.id,
      course_code: selectedCourseData.id,
      name: selectedCourseData.name.split(" - ")[1],
      credit_hours: effectiveSlotCount,
    };
    slot.teacher = {
      slug: selectedTeacherData.code,
      code: selectedTeacherData.slug,
      teacher_code: selectedTeacherData.slug,
      name: selectedTeacherData.name,
    };
    slot.type = "Available";
    slot.colspan = effectiveSlotCount;

    slotColspan(dayData.slots);

    // Update raw data structure
    const dayName = dayData.day;
    if (!processedRoutineData.value.routine_data[dayName]) {
      processedRoutineData.value.routine_data[dayName] = [];
    }

    const timeslotIdx = processedTimeslots.value.findIndex(
      (ts) => (ts.id || ts.timeslot_id) === slot.id,
    );
    const existingEntryIdx = processedRoutineData.value.routine_data[
      dayName
    ].findIndex((e) => e.slot === timeslotIdx);

    const newEntry = {
      slot: timeslotIdx,
      course: selectedCourseData.id,
      teacher: selectedTeacherData.slug,
      slot_count: effectiveSlotCount,
    };

    if (existingEntryIdx !== -1) {
      processedRoutineData.value.routine_data[dayName][existingEntryIdx] =
        newEntry;
    } else {
      processedRoutineData.value.routine_data[dayName].push(newEntry);
    }

    updateDraftCache();
    isEditModalVisible.value = false;
    isEditingProcessedRoutine.value = false;
    editedSlot.value = null;
    currentDayIndex.value = null;
    currentTimeslotId.value = null;
    clearErrors();
    toast.add({
      severity: "success",
      summary: "Success",
      detail: "Preview slot updated and cached.",
      life: 3000,
    });
    return;
  }

  try {
    // console.log('routine', routineStore.routineData);
    const response = await apiClient.post("/routine-data/", {
      day_of_week: dayData.id,
      time_slot: slot.id,
      course: editedSlot.value.course,
      teacher: editedSlot.value.teacher,
      routine: routineStore.routineData?.slug,
      slot_count: effectiveSlotCount,
    });
    await fetchRoutine();
    isEditModalVisible.value = false;
    editedSlot.value = null;
    currentDayIndex.value = null;
    currentTimeslotId.value = null;
    clearErrors();
    toast.add({
      severity: "success",
      summary: "Success",
      detail: "Slot updated successfully.",
      life: 3000,
    });
  } catch (error) {
    if (error.response && error.response.data) {
      const backendErrors = error.response.data;
      for (const field in backendErrors) {
        if (Object.hasOwnProperty.call(backendErrors, field)) {
          const messages = Array.isArray(backendErrors[field])
            ? backendErrors[field].join(", ")
            : backendErrors[field];
          if (field === "course") {
            courseError.value = messages;
          } else if (field === "teacher") {
            teacherError.value = messages;
          } else {
            // Handle any other backend error field
            console.error(`Backend error for ${field}: ${messages}`);
            generalError.value = `${field}: ${messages}`;
          }
        }
      }
    } else {
      // Handle generic error or display a global message
      console.error("An unexpected error occurred:", error);
      toast.add({
        severity: "error",
        summary: "Error",
        detail: "An unexpected error occurred while saving the slot.",
        life: 3000,
      });
    }
  }
};

const clearErrors = () => {
  courseError.value = "";
  teacherError.value = "";
  generalError.value = "";
};
initializeRoutine();

const clearSlot = async (dayId, timeslotId) => {
  if (!confirm("Are you sure you want to clear this slot?")) {
    return;
  }

  try {
    await apiClient.delete("/routine-data/delete_slot/", {
      params: {
        day_of_week: dayId,
        time_slot: timeslotId,
        routine: routineSlug,
      },
    });

    const dayData = routineData.value.days.find((day) => day.id === dayId);
    const slot = dayData.slots.find((s) => s.id === timeslotId);

    if (slot) {
      const originalColspan = slot.colspan || 1;
      slot.course = null;
      slot.teacher = null;
      slot.room = null;
      slot.type = "empty";
      slot.colspan = 1;

      // Restore hidden slots
      const currentSlotIndex = dayData.slots.indexOf(slot);
      for (let i = 1; i < originalColspan; i++) {
        const nextSlotIndex = currentSlotIndex + i;
        if (nextSlotIndex < dayData.slots.length) {
          const nextSlot = dayData.slots[nextSlotIndex];
          if (nextSlot.type === "hidden") {
            nextSlot.type = "empty";
          }
        }
      }
      slotColspan(dayData.slots);
    }

    toast.add({
      severity: "success",
      summary: "Success",
      detail: "Slot cleared successfully.",
      life: 3000,
    });
  } catch (error) {
    console.error("Error clearing slot:", error);
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Failed to clear slot.",
      life: 3000,
    });
  }
};

const closeEditModal = () => {
  isEditModalVisible.value = false;
  isEditingProcessedRoutine.value = false;
  editedSlot.value = null;
  currentDayIndex.value = null;
  currentTimeslotId.value = null;
  clearErrors();
};

const fetchFormData = async () => {
  try {
    const response = await apiClient.get("/data_cache/form_data/");
    departments.value = response.data.departments.map((d) => ({
      name: d.department_name || "Unnamed Department",
      code: d.department_id,
    }));
    batches.value = response.data.batches.map((b) => ({
      name: b.batch_name || "Unnamed Batch",
      id: b.batch_id,
    }));
    years.value = response.data.years.map((y) => ({
      name: y.title || "Unnamed Year",
      code: y.year_id,
    }));
    semesters.value = response.data.semesters.map((s) => ({
      name: s.title || "Unnamed Semester",
      code: s.semester_id,
    }));
  } catch (error) {
    console.error("Error fetching form data:", error);
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Failed to fetch form data.",
      life: 3000,
    });
  }
};

const openRoutineInfoModal = async () => {
  console.log("openRoutineInfoModal called"); // Added for debugging
  await fetchFormData();
  const routine = routineStore.routineData;
  editedRoutineInfo.value = {
    department: routine?.department?.department_id || null,
    batch: routine?.batch?.batch_id || null,
    year: routine?.year?.year_id || null,
    semester: routine?.semester?.semester_id || null,
    effective_from: routine?.effective_from
      ? new Date(routine.effective_from)
      : null, // Convert to Date object
    routine_year: routine?.routine_year || null, // Add this line
  };
  departmentError.value = "";
  batchError.value = "";
  yearError.value = "";
  semesterError.value = "";
  effectiveFromError.value = ""; // Add this line
  routineYearError.value = ""; // Add this line
  isRoutineInfoModalVisible.value = true;
  console.log(
    "isRoutineInfoModalVisible set to:",
    isRoutineInfoModalVisible.value,
  ); // Added for debugging
};

const draggedSlot = ref(null);

const onDragStart = (event, dayId, slotId) => {
  const dayData = routineData.value.days.find((day) => day.id === dayId);
  const slot = dayData.slots.find((s) => s.id === slotId);
  if (slot && (slot.course || slot.teacher)) {
    draggedSlot.value = { dayId, slotId, ...slot };
    event.dataTransfer.effectAllowed = "move";
    // For Firefox support
    event.dataTransfer.setData("text/plain", JSON.stringify({ dayId, slotId }));
  } else {
    event.preventDefault();
  }
};

const onDragOver = (event) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
};

const onDrop = async (event, targetDayId, targetSlotId) => {
  event.preventDefault();
  if (!draggedSlot.value) return;

  const { dayId: sourceDayId, slotId: sourceSlotId } = draggedSlot.value;

  // Don't do anything if dropped on the same slot
  if (sourceDayId === targetDayId && sourceSlotId === targetSlotId) {
    draggedSlot.value = null;
    return;
  }

  try {
    // 1. Save to the new slot
    await apiClient.post("/routine-data/", {
      day_of_week: targetDayId,
      time_slot: targetSlotId,
      course: draggedSlot.value.course?.id || draggedSlot.value.course,
      teacher: draggedSlot.value.teacher?.slug || draggedSlot.value.teacher,
      routine: routineSlug,
      slot_count: draggedSlot.value.colspan || 1,
    });

    // 2. Clear the old slot - using params for DELETE is more robust
    await apiClient.delete("/routine-data/delete_slot/", {
      params: {
        day_of_week: sourceDayId,
        time_slot: sourceSlotId,
        routine: routineSlug,
      },
    });

    await fetchRoutine();
    toast.add({
      severity: "success",
      summary: "Success",
      detail: "Slot moved successfully.",
      life: 3000,
    });
  } catch (error) {
    console.error("Error moving slot:", error);
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Failed to move slot. " + (error.response?.data?.error || ""),
      life: 3000,
    });
  } finally {
    draggedSlot.value = null;
  }
};

const closeRoutineInfoModal = () => {
  isRoutineInfoModalVisible.value = false;
  editedRoutineInfo.value = {
    department: null,
    batch: null,
    year: null,
    semester: null,
    effective_from: null, // Add this line
    routine_year: null, // Add this line
  };
  departmentError.value = "";
  batchError.value = "";
  yearError.value = "";
  semesterError.value = "";
  effectiveFromError.value = ""; // Add this line
  routineYearError.value = ""; // Add this line
};

const saveRoutineInfo = async () => {
  departmentError.value = "";
  batchError.value = "";
  yearError.value = "";
  semesterError.value = "";

  let hasError = false;
  if (!editedRoutineInfo.value.department) {
    departmentError.value = "Department is required.";
    hasError = true;
  }
  if (!editedRoutineInfo.value.batch) {
    batchError.value = "Batch is required.";
    hasError = true;
  }
  if (!editedRoutineInfo.value.year) {
    yearError.value = "Year is required.";
    hasError = true;
  }
  if (!editedRoutineInfo.value.semester) {
    semesterError.value = "Semester is required.";
    hasError = true;
  }

  if (hasError) {
    return;
  }

  try {
    let effective_from_formatted = null;
    if (editedRoutineInfo.value.effective_from) {
      const date = new Date(editedRoutineInfo.value.effective_from);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      effective_from_formatted = `${year}-${month}-${day}`;
    }

    const response = await apiClient.patch(`/routines/${routineSlug}/`, {
      department: editedRoutineInfo.value.department,
      batch: editedRoutineInfo.value.batch,
      year: editedRoutineInfo.value.year,
      semester: editedRoutineInfo.value.semester,
      effective_from: effective_from_formatted,
      routine_year: editedRoutineInfo.value.routine_year,
    });

    // Update the routine data in store
    await fetchRoutine();

    isRoutineInfoModalVisible.value = false;
    closeRoutineInfoModal();
    toast.add({
      severity: "success",
      summary: "Success",
      detail: "Routine information updated successfully.",
      life: 3000,
    });
  } catch (error) {
    if (error.response && error.response.data) {
      const backendErrors = error.response.data;
      if (backendErrors.error) {
        toast.add({
          severity: "error",
          summary: "Error",
          detail: backendErrors.error,
          life: 3000,
        });
      } else {
        for (const field in backendErrors) {
          if (Object.hasOwnProperty.call(backendErrors, field)) {
            const messages = Array.isArray(backendErrors[field])
              ? backendErrors[field].join(", ")
              : backendErrors[field];
            if (field === "department") {
              departmentError.value = messages;
            } else if (field === "batch") {
              batchError.value = messages;
            } else if (field === "year") {
              yearError.value = messages;
            } else if (field === "semester") {
              semesterError.value = messages;
            } else if (field === "effective_from") {
              // Add backend error handling
              effectiveFromError.value = messages;
            } else if (field === "routine_year") {
              // Add backend error handling
              routineYearError.value = messages;
            }
          }
        }
      }
    } else {
      console.error("An unexpected error occurred:", error);
      toast.add({
        severity: "error",
        summary: "Error",
        detail:
          "An unexpected error occurred while updating routine information.",
        life: 3000,
      });
    }
  }
};

const openUploadDrawer = () => {
  isUploadDrawerVisible.value = true;
  uploadFile.value = null;
};

const onFileSelect = (event) => {
  uploadFile.value = event.files[0];
};

const processFile = async () => {
  if (!uploadFile.value) return;

  isProcessing.value = true;
  const formData = new FormData();
  formData.append("file", uploadFile.value);

  try {
    const response = await apiClient.post("/routines/upload/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    const apiResponse = response.data.data || response.data;
    if (apiResponse && typeof apiResponse === "object") {
      await initializeProcessedRoutine(apiResponse);
    }
  } catch (err) {
    console.error("Error processing routine file:", err);
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Failed to process routine file.",
      life: 3000,
    });
  } finally {
    isProcessing.value = false;
  }
};

const initializeProcessedRoutine = async (
  routineDataFromAPI,
  existingDraftId = null,
) => {
  try {
    if (processedTimeslots.value.length === 0) {
      const timeslotsResponse = await apiClient.get("/routines/timeslots/");
      processedTimeslots.value = timeslotsResponse.data;
    }

    const daysResponse = await apiClient.get("/routines/days/");
    const daysData = daysResponse.data;

    const dayOrder = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];
    const orderedDays = dayOrder
      .map((dayName) =>
        daysData.find((d) => d.name.toLowerCase() === dayName.toLowerCase()),
      )
      .filter((d) => d);

    initProcessedRoutine(orderedDays, processedTimeslots.value, {
      department: routineDataFromAPI.department,
      year: routineDataFromAPI.year,
      batch: routineDataFromAPI.batch,
      semester: routineDataFromAPI.semester,
    });

    const routineDataStructured = routineDataFromAPI.routine_data || {};
    populateRoutineFromExtractedData(
      routineDataStructured,
      processedTimeslots.value,
      {
        department: routineDataFromAPI.department,
        year: routineDataFromAPI.year,
        batch: routineDataFromAPI.batch,
        semester: routineDataFromAPI.semester,
        effective_from: routineDataFromAPI.effective_from,
        routine_year: routineDataFromAPI.routine_year,
      },
    );

    processedRoutineData.value = routineDataFromAPI;

    // Save to drafts if not already there
    const draftId =
      existingDraftId || routineDataFromAPI.id || Date.now().toString();
    if (!processedRoutineData.value.id) processedRoutineData.value.id = draftId;

    const existingDraftIndex = processedDrafts.value.findIndex(
      (d) => d.id === draftId,
    );

    const draftData = {
      id: draftId,
      name:
        routineDataFromAPI.name || `Routine_${new Date().toLocaleDateString()}`,
      timestamp: new Date().toISOString(),
      data: routineDataFromAPI,
      status: "Draft",
    };

    if (existingDraftIndex === -1) {
      processedDrafts.value.push(draftData);
    } else {
      processedDrafts.value[existingDraftIndex] = draftData;
    }
    saveDraftsToStorage();

    showProcessedRoutine.value = true;
    isUploadDrawerVisible.value = false;
  } catch (error) {
    console.error("Error initializing processed routine:", error);
  }
};

const closeProcessedRoutineModal = () => {
  showProcessedRoutine.value = false;
  processedRoutineData.value = null;
};

const previewDraft = (draft) => {
  initializeProcessedRoutine(draft.data, draft.id);
};

const onProcessedRoutineDrop = ({ source, target }) => {
  if (!processedRoutine.value || !processedRoutineData.value) return;

  const { dayId: sourceDayId, slotId: sourceSlotId } = source;
  const { dayId: targetDayId, slotId: targetSlotId } = target;

  // Don't do anything if dropped on the same slot
  if (sourceDayId === targetDayId && sourceSlotId === targetSlotId) return;

  const sourceDay = processedRoutine.value.days.find(
    (d) => d.id === sourceDayId,
  );
  const targetDay = processedRoutine.value.days.find(
    (d) => d.id === targetDayId,
  );
  if (!sourceDay || !targetDay) return;

  const targetSlot = targetDay.slots.find((s) => s.id === targetSlotId);
  if (!targetSlot || targetSlot.type === "break" || targetSlot.type === "lunch")
    return;

  // 1. Update UI structure (processedRoutine)
  const sourceSlotInUI = sourceDay.slots.find((s) => s.id === sourceSlotId);
  if (sourceSlotInUI) {
    const course = sourceSlotInUI.course;
    const teacher = sourceSlotInUI.teacher;
    const room = sourceSlotInUI.room;
    const note = sourceSlotInUI.note;
    const colspan = sourceSlotInUI.colspan;

    // Clear source
    sourceSlotInUI.course = null;
    sourceSlotInUI.teacher = null;
    sourceSlotInUI.room = null;
    sourceSlotInUI.note = null;
    sourceSlotInUI.type = "empty";
    sourceSlotInUI.colspan = 1;

    // Restore hidden slots if any at source
    const sourceIdx = sourceDay.slots.indexOf(sourceSlotInUI);
    for (let i = 1; i < colspan; i++) {
      if (sourceDay.slots[sourceIdx + i]?.type === "hidden") {
        sourceDay.slots[sourceIdx + i].type = "empty";
      }
    }

    // If target was already booked, we need to clear its hidden slots too
    if (targetSlot.type === "Available" && targetSlot.colspan > 1) {
      const targetIdx = targetDay.slots.indexOf(targetSlot);
      for (let i = 1; i < targetSlot.colspan; i++) {
        if (targetDay.slots[targetIdx + i]?.type === "hidden") {
          targetDay.slots[targetIdx + i].type = "empty";
        }
      }
    }

    // Set target
    targetSlot.course = course;
    targetSlot.teacher = teacher;
    targetSlot.room = room;
    targetSlot.note = note;
    targetSlot.type = "Available";
    targetSlot.colspan = colspan;

    // Recalculate colspans for both days
    slotColspan(sourceDay.slots);
    slotColspan(targetDay.slots);
  }

  // 2. Update raw data structure (processedRoutineData)
  const sourceDayName = sourceDay.day;
  const targetDayName = targetDay.day;

  if (processedRoutineData.value.routine_data) {
    // Ensure both days exist in routine_data
    if (!processedRoutineData.value.routine_data[sourceDayName]) {
      processedRoutineData.value.routine_data[sourceDayName] = [];
    }
    if (!processedRoutineData.value.routine_data[targetDayName]) {
      processedRoutineData.value.routine_data[targetDayName] = [];
    }

    const sourceEntries =
      processedRoutineData.value.routine_data[sourceDayName];
    const targetEntries =
      processedRoutineData.value.routine_data[targetDayName];

    // Find slot index in timeslots
    const sourceSlotIdx = processedTimeslots.value.findIndex(
      (ts) => (ts.id || ts.timeslot_id) === sourceSlotId,
    );
    const targetSlotIdx = processedTimeslots.value.findIndex(
      (ts) => (ts.id || ts.timeslot_id) === targetSlotId,
    );

    // Find source entry
    const entryIdx = sourceEntries.findIndex((e) => e.slot === sourceSlotIdx);
    if (entryIdx !== -1) {
      const entry = sourceEntries.splice(entryIdx, 1)[0];
      entry.slot = targetSlotIdx;

      // Check if target already has an entry and remove it (replacement)
      const existingTargetIdx = targetEntries.findIndex(
        (e) => e.slot === targetSlotIdx,
      );
      if (existingTargetIdx !== -1) {
        targetEntries.splice(existingTargetIdx, 1);
      }

      targetEntries.push(entry);
    }
  }

  // 3. Update cache
  updateDraftCache();

  toast.add({
    severity: "success",
    summary: "Updated",
    detail: "Preview updated and saved to cache.",
    life: 2000,
  });
};

const updateDraftCache = () => {
  const draftId = processedRoutineData.value.id;
  if (draftId) {
    const draftIndex = processedDrafts.value.findIndex((d) => d.id === draftId);
    if (draftIndex !== -1) {
      processedDrafts.value[draftIndex].data = {
        ...processedRoutineData.value,
      };
      processedDrafts.value[draftIndex].timestamp = new Date().toISOString();
      saveDraftsToStorage();
    }
  }
};

const onProcessedRoutineEdit = async ({ dayData, slot }) => {
  currentDayIndex.value = dayData.id;
  currentTimeslotId.value = slot.id;
  isEditingProcessedRoutine.value = true;

  slotToEdit.value = slot;
  await getCourse();

  editedSlot.value = {
    course: slot.course?.id || slot.course?.code || slot.course,
    teacher: slot.teacher?.slug || slot.teacher?.code || slot.teacher,
    slot_count: slot.colspan || 1,
  };
  isEditModalVisible.value = true;
};

const onProcessedRoutineDelete = ({ dayData, slot }) => {
  if (!confirm("Are you sure you want to clear this slot in the preview?")) {
    return;
  }

  const originalColspan = slot.colspan || 1;
  slot.course = null;
  slot.teacher = null;
  slot.room = null;
  slot.note = null;
  slot.type = "empty";
  slot.colspan = 1;

  // Restore hidden slots
  const currentSlotIndex = dayData.slots.indexOf(slot);
  for (let i = 1; i < originalColspan; i++) {
    const nextSlot = dayData.slots[currentSlotIndex + i];
    if (nextSlot?.type === "hidden") {
      nextSlot.type = "empty";
    }
  }
  slotColspan(dayData.slots);

  // Update raw data structure
  const dayName = dayData.day;
  if (processedRoutineData.value.routine_data?.[dayName]) {
    const timeslotIdx = processedTimeslots.value.findIndex(
      (ts) => (ts.id || ts.timeslot_id) === slot.id,
    );
    const entryIdx = processedRoutineData.value.routine_data[dayName].findIndex(
      (e) => e.slot === timeslotIdx,
    );
    if (entryIdx !== -1) {
      processedRoutineData.value.routine_data[dayName].splice(entryIdx, 1);
    }
  }

  updateDraftCache();
  toast.add({
    severity: "success",
    summary: "Deleted",
    detail: "Slot cleared in preview.",
    life: 2000,
  });
};

const approveProcessedRoutine = async () => {
  if (!processedRoutineData.value || !processedRoutine.value) return;

  try {
    isProcessing.value = true;
    const routineSlug = route.params.slug;

    // Extract routine data into a flat array of slots to update
    const slotsToUpdate = [];
    processedRoutine.value.days.forEach((day) => {
      day.slots.forEach((slot) => {
        if (slot.course && slot.teacher) {
          slotsToUpdate.push({
            day_of_week: day.id,
            time_slot: slot.id,
            course: slot.course.id || slot.course.code || slot.course,
            teacher: slot.teacher.slug || slot.teacher.code || slot.teacher,
            routine: routineSlug,
            slot_count: slot.colspan || 1,
          });
        }
      });
    });

    if (slotsToUpdate.length === 0) {
      toast.add({
        severity: "warn",
        summary: "Warning",
        detail: "No valid slots found to update.",
        life: 3000,
      });
      return;
    }

    let successCount = 0;
    for (const slotData of slotsToUpdate) {
      try {
        await apiClient.post("/routine-data/", slotData);
        successCount++;
      } catch (err) {
        console.error(
          `Failed to update slot: Day ${slotData.day_of_week}, Slot ${slotData.time_slot}`,
          err,
        );
      }
    }

    await fetchRoutine();

    // Remove from drafts upon successful approval
    const draftId = processedRoutineData.value.id;
    if (draftId) {
      const draftIndex = processedDrafts.value.findIndex(
        (d) => d.id === draftId,
      );
      if (draftIndex !== -1) {
        processedDrafts.value.splice(draftIndex, 1);
        saveDraftsToStorage();
      }
    }

    toast.add({
      severity: "success",
      summary: "Success",
      detail: `Successfully updated ${successCount} slots from PDF.`,
      life: 3000,
    });

    showProcessedRoutine.value = false;
  } catch (error) {
    console.error("Error applying routine data:", error);
    toast.add({
      severity: "error",
      summary: "Error",
      detail: "Failed to apply routine data.",
      life: 3000,
    });
  } finally {
    isProcessing.value = false;
  }
};

const fetchRoutine = async () => {
  try {
    const routineResponse = await apiClient.get(`/routines/${routineSlug}`);
    // console.log(routineResponse.data);
    // singleRoutine.value = routineResponse.data;
    routineStore.setRoutineData(routineResponse.data);
    initializeRoutineData();
  } catch (error) {
    console.error("Error fetching data:", error);
  }
};

const viewRoutine = (slug) => {
  router.push({ name: "RoutineView", params: { slug } });
};

const editRoom = (slug) => {
  router.push({ name: "RoomEdit", params: { slug } });
};

onMounted(async () => {
  loadDraftsFromStorage();
  await routineStore.fetchAppSettings();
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
