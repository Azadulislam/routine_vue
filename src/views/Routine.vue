<template>
  <div class="routine-page p-8">
    <div class="flex justify-between items-center">
      <h1 class="text-3xl font-bold mb-4 text-gray-900 dark:text-blue-800">
        Routine Page
      </h1>
      <div class="mt-4 flex gap-2">
        <Button
          label="Create New Routine"
          icon="pi pi-plus"
          @click="openNewRoutineModal"
          class="p-button-primary"
        />
      </div>
    </div>

    <div class="card mt-4">
      <DataTable
        :value="routines"
        responsiveLayout="scroll"
        class="p-datatable-sm"
      >
        <template #empty>
          <div class="p-8 text-center">
            <p v-if="!error" class="text-gray-500 text-lg">
              No routine created.
            </p>
            <p v-else class="text-yellow-600 text-lg">
              Error loading data. Showing default routines.
            </p>
          </div>
        </template>
        <Column field="name" header="Routine Name"></Column>
        <Column field="department" header="Department"></Column>
        <Column field="batch" header="Batch"></Column>
        <Column field="year" header="Year"></Column>
        <Column field="semester" header="Semester"></Column>
        <Column field="effective_from" header="Effective From"></Column>
        <Column field="routine_year" header="Routine Year"></Column>
        <Column field="status" header="Status">
          <template #body="slotProps">
            <div class="relative inline-block">
              <span
                :class="[
                  getStatusChipClass(slotProps.data.status),
                  'cursor-pointer',
                ]"
                @click="toggleStatusDropdown($event, slotProps.data)"
                aria-haspopup="true"
                aria-controls="status_overlay_panel"
              >
                {{ getStatusLabel(slotProps.data.status) }}
                <i class="pi pi-chevron-down ml-2 text-xs"></i>
              </span>
              <Popover
                ref="statusOverlayPanel"
                id="status_overlay_panel"
                :showCloseIcon="true"
              >
                <div class="status-options">
                  <div
                    v-for="option in routineStore.statusOptions"
                    :key="option.value"
                    class="status-option p-1.5 cursor-pointer"
                    @click="selectStatus(option.value)"
                  >
                    <span
                      :class="getStatusChipClass(option.value)"
                      class="w-full inline-block text-center"
                    >
                      {{ option.label }}
                    </span>
                  </div>
                </div>
              </Popover>
            </div>
          </template>
        </Column>
        <Column header="Actions">
          <template #body="slotProps">
            <Button
              icon="pi pi-eye"
              class="p-button-rounded p-button-text"
              @click="viewRoutine(slotProps.data.slug)"
            />
            <Button
              icon="pi pi-pencil"
              class="p-button-rounded p-button-text p-button-warning"
              @click="editRoutine(slotProps.data.slug)"
            />
            <Button
              icon="pi pi-building"
              class="p-button-rounded p-button-text p-button-info"
              @click="editRoom(slotProps.data.slug)"
            />
            <Button
              v-if="
                slotProps.data.status === 'published-routine' ||
                slotProps.data.status === 'archived-routine'
              "
              icon="pi pi-copy"
              class="p-button-rounded p-button-text p-button-secondary"
              @click="openDuplicateModal(slotProps.data)"
              title="Duplicate Routine"
            />
            <Button
              icon="pi pi-trash"
              class="p-button-rounded p-button-text p-button-danger"
              @click="deleteRoutine(slotProps.data.slug)"
            />
          </template>
        </Column>
      </DataTable>
    </div>

    <Drawer
      v-model:visible="displayModal"
      header="Create New Routine"
      :modal="true"
      :dismissable="false"
      :style="{ width: '40vw' }"
      class="!w-full md:!w-80 lg:!w-[30rem]"
    >
      <div class="p-fluid">
        <Message
          v-if="nonFieldErrors.length > 0"
          severity="error"
          :closable="false"
          class="mb-4"
        >
          <ul>
            <li v-for="(error, index) in nonFieldErrors" :key="index">
              {{ error }}
            </li>
          </ul>
        </Message>
        <div class="field mb-4">
          <label for="routineName" class="font-bold block mb-2"
            >Routine Name</label
          >
          <InputText
            id="routineName"
            v-model="newRoutine.name"
            type="text"
            class="w-full"
            :invalid="
              (validationErrors?.name && validationErrors.name.length > 0) ||
              isNameUnique === false
            "
          />
          <Message
            v-if="validationErrors?.name && validationErrors.name.length > 0"
            severity="error"
            :closable="false"
            variant="simple"
            >{{ validationErrors.name[0] }}</Message
          >
          <Message
            v-else-if="isNameUnique === false"
            severity="error"
            :closable="false"
            variant="simple"
            >Routine name is not unique.</Message
          >
          <Message
            v-else-if="isNameUnique === true"
            severity="success"
            :closable="false"
            variant="simple"
            >Routine name is unique.</Message
          >
        </div>

        <div class="field mb-4">
          <label for="department" class="font-bold block mb-2"
            >Department</label
          >
          <Select
            id="department"
            v-model="newRoutine.department"
            :options="departments"
            optionLabel="name"
            optionValue="code"
            placeholder="Select a Department"
            class="w-full"
            :invalid="
              validationErrors?.department &&
              validationErrors.department.length > 0
            "
          />
          <Message
            v-if="
              validationErrors?.department &&
              validationErrors.department.length > 0
            "
            severity="error"
            :closable="false"
            variant="simple"
            >{{ validationErrors.department[0] }}</Message
          >
        </div>

        <div class="field mb-4">
          <label for="batch" class="font-bold block mb-2">Batch</label>
          <Select
            id="batch"
            v-model="newRoutine.batch"
            :options="batches"
            optionLabel="name"
            optionValue="id"
            placeholder="Select a Batch"
            class="w-full"
            :invalid="
              validationErrors?.batch && validationErrors.batch.length > 0
            "
          />
          <Message
            v-if="validationErrors?.batch && validationErrors.batch.length > 0"
            severity="error"
            :closable="false"
            variant="simple"
            >{{ validationErrors.batch[0] }}</Message
          >
        </div>

        <div class="field mb-4">
          <label for="year" class="font-bold block mb-2">Year</label>
          <Select
            id="year"
            v-model="newRoutine.year"
            :options="years"
            optionLabel="name"
            optionValue="code"
            placeholder="Select a Year"
            class="w-full"
            :invalid="
              validationErrors?.year && validationErrors.year.length > 0
            "
          />
          <Message
            v-if="validationErrors?.year && validationErrors.year.length > 0"
            severity="error"
            :closable="false"
            variant="simple"
            >{{ validationErrors.year[0] }}</Message
          >
        </div>

        <div class="field mb-4">
          <label for="semester" class="font-bold block mb-2">Semester</label>
          <Select
            v-model="newRoutine.semester"
            :options="semesters"
            optionLabel="name"
            optionValue="code"
            placeholder="Select semester"
            class="w-full"
            :invalid="
              validationErrors?.semester && validationErrors.semester.length > 0
            "
          />
          <Message
            v-if="
              validationErrors?.semester && validationErrors.semester.length > 0
            "
            severity="error"
            :closable="false"
            variant="simple"
            >{{ validationErrors.semester[0] }}</Message
          >
        </div>
        <div class="field mb-4">
          <label for="effectiveFrom" class="font-bold block mb-2"
            >Effective From</label
          >
          <DatePicker
            id="effectiveFrom"
            v-model="newRoutine.effective_from"
            dateFormat="yy-mm-dd"
            placeholder="Select effective date"
            class="w-full"
            :invalid="
              validationErrors?.effective_from &&
              validationErrors.effective_from.length > 0
            "
          />
          <Message
            v-if="
              validationErrors?.effective_from &&
              validationErrors.effective_from.length > 0
            "
            severity="error"
            :closable="false"
            variant="simple"
            >{{ validationErrors.effective_from[0] }}</Message
          >
        </div>
        <div class="field mb-4">
          <label for="routineYear" class="font-bold block mb-2"
            >Routine Year</label
          >
          <InputText
            id="routineYear"
            v-model="newRoutine.routine_year"
            type="number"
            placeholder="Enter year"
            class="w-full"
            :invalid="
              validationErrors?.routine_year &&
              validationErrors.routine_year.length > 0
            "
          />
          <Message
            v-if="
              validationErrors?.routine_year &&
              validationErrors.routine_year.length > 0
            "
            severity="error"
            :closable="false"
            variant="simple"
            >{{ validationErrors.routine_year[0] }}</Message
          >
        </div>
      </div>

      <template #footer>
        <Button
          label="Cancel"
          icon="pi pi-times"
          @click="closeNewRoutineModal"
          class="p-button-text"
        />
        <Button
          label="Create"
          icon="pi pi-check"
          @click="createRoutine"
          autofocus
        />
      </template>
    </Drawer>

    <ConfirmDialog></ConfirmDialog>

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
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from "vue";
import apiClient from "../axios";
import Button from "primevue/button";
import Drawer from "primevue/drawer";
import InputText from "primevue/inputtext";
import Select from "primevue/select";
import DatePicker from "primevue/datepicker";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Message from "primevue/message"; // Import Message
import Popover from "primevue/popover";
import ConfirmDialog from "primevue/confirmdialog";
import Dialog from "primevue/dialog";
import { useConfirm } from "primevue/useconfirm";
import { useRouter } from "vue-router";
import { useRoutineStore } from "../stores/routine";

const routines = ref([]);
const loading = ref(true);
const error = ref(null);
const validationErrors = ref({});
const nonFieldErrors = ref([]);
const isNameUnique = ref(null); // null: no check yet, true: unique, false: not unique
let debounceTimeout = null;

const router = useRouter();
const routineStore = useRoutineStore(); // Initialize the store
const confirm = useConfirm();
const statusOverlayPanel = ref(null);
const currentRoutineSlug = ref(null);

const displayModal = ref(false);
const duplicateDialogVisible = ref(false);
const routineToDuplicate = ref(null);
const newRoutineName = ref("");
const duplicating = ref(false);

const openDuplicateModal = (routine) => {
  routineToDuplicate.value = routine;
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
      routineToDuplicate.value.slug,
      newRoutineName.value,
    );
    duplicateDialogVisible.value = false;
    // Refresh the list
    await fetchRoutines();
    // Optionally redirect to edit page
    router.push({
      name: "RoutineEdit",
      params: { slug: duplicatedRoutine.slug },
    });
  } catch (err) {
    console.error("Error duplicating routine:", err);
  } finally {
    duplicating.value = false;
  }
};

// Function to get the status label from the status value
const getStatusLabel = (statusValue) => {
  const option = routineStore.statusOptions?.find(
    (opt) => opt.value === statusValue,
  );
  return option ? option.label : "Draft";
};

const getStatusChipClass = (status) => {
  const baseClasses =
    "px-3 py-1 rounded-xl text-sm font-medium inline-flex items-center transition-all duration-200";
  // Map status values to their respective classes
  const statusClasses = {
    draft: `${baseClasses} bg-yellow-500 text-white hover:bg-yellow-600`,
    "draft-routine": `${baseClasses} bg-yellow-500 text-white hover:bg-yellow-600`,
    published: `${baseClasses} bg-emerald-500 text-white hover:bg-emerald-600`,
    "published-routine": `${baseClasses} bg-emerald-500 text-white hover:bg-emerald-600`,
    archived: `${baseClasses} bg-red-500 text-white hover:bg-red-600`,
    "archived-routine": `${baseClasses} bg-red-500 text-white hover:bg-red-600`,
    pending: `${baseClasses} bg-blue-500 text-white hover:bg-blue-600`,
    "pending-routine": `${baseClasses} bg-blue-500 text-white hover:bg-blue-600`,
  };

  // Check if the status exists in the map, if not return draft style as default
  return statusClasses[status] || statusClasses["draft"];
};

// Function to toggle the status dropdown
const toggleStatusDropdown = (event, routineItem) => {
  currentRoutineSlug.value = routineItem.slug;
  statusOverlayPanel.value.toggle(event);
};

// Function to select a status from the dropdown
const selectStatus = async (statusValue) => {
  if (currentRoutineSlug.value) {
    // Check if trying to publish and if there's already a published routine
    if (statusValue === "published-routine") {
      const currentRoutine = routines.value.find(
        (r) => r.slug === currentRoutineSlug.value,
      );
      const existingPublished = routines.value.find(
        (r) =>
          r.status === "published-routine" &&
          r.department === currentRoutine.department &&
          r.batch === currentRoutine.batch &&
          r.year === currentRoutine.year &&
          r.semister === currentRoutine.samister &&
          r.slug !== currentRoutineSlug.value,
      );

      if (existingPublished) {
        confirm.require({
          message: `There is already a published routine for ${currentRoutine.department} - ${currentRoutine.batch}. Publishing this routine will archive the existing one. Do you want to continue?`,
          header: "Confirm Publish",
          icon: "pi pi-exclamation-triangle",
          rejectProps: {
            label: "Cancel",
            severity: "secondary",
            outlined: true,
          },
          acceptProps: {
            label: "Publish",
            severity: "danger",
          },
          accept: () => {
            updateStatus(currentRoutineSlug.value, statusValue);
          },
        });
      } else {
        updateStatus(currentRoutineSlug.value, statusValue);
      }
    } else {
      updateStatus(currentRoutineSlug.value, statusValue);
    }
  }
  statusOverlayPanel.value.hide();
};
const newRoutine = ref({
  name: "",
  department: null,
  batch: null,
  year: null,
  semester: null,
  routine_year: null,
  effective_from: null,
  status: "draft-routine", // Set default status to draft
});

watch(
  () => newRoutine.value.name,
  (newName) => {
    // Clear name-related validation errors when the name changes
    if (validationErrors.value.name) {
      validationErrors.value.name = [];
    }

    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    if (newName.trim() === "") {
      isNameUnique.value = null;
      return;
    }
    debounceTimeout = setTimeout(async () => {
      try {
        const response = await apiClient.get(
          `/routines/check_name_uniqueness/?name=${newName}`,
        );
        isNameUnique.value = response.data.is_unique;
      } catch (err) {
        console.error("Error checking name uniqueness:", err);
        isNameUnique.value = null; // Reset or handle error state
      }
    }, 500); // Debounce for 500ms
  },
);

watch(
  () => newRoutine.value.department,
  () => {
    if (validationErrors.value.department) {
      validationErrors.value.department = [];
    }
  },
);

watch(
  () => newRoutine.value.batch,
  () => {
    if (validationErrors.value.batch) {
      validationErrors.value.batch = [];
    }
  },
);

watch(
  () => newRoutine.value.year,
  () => {
    if (validationErrors.value.year) {
      validationErrors.value.year = [];
    }
  },
);

watch(
  () => newRoutine.value.semester,
  () => {
    if (validationErrors.value.semester) {
      validationErrors.value.semester = [];
    }
  },
);

watch(
  () => newRoutine.value.effective_from,
  (newDate) => {
    if (validationErrors.value.effective_from) {
      validationErrors.value.effective_from = [];
    }
    if (newDate) {
      newRoutine.value.routine_year = new Date(newDate).getFullYear();
    }
  },
);

watch(
  () => newRoutine.value.routine_year,
  () => {
    if (validationErrors.value.routine_year) {
      validationErrors.value.routine_year = [];
    }
  },
);

const departments = ref([]);
const semesters = ref([]);
const batches = ref([]);
const years = ref([]);

const dummyRoutines = ref([
  {
    slug: "1",
    name: "Fall-2025 (1st Batch, 3rd Year 1st Semester)",
    department: "Computer Science",
    year: "3rd Year",
    semester: "1st Semester",
  },
  {
    slug: "2",
    name: "Spring-2025 (2nd Batch, 2nd Year 2nd Semester)",
    department: "Electrical Engineering",
    year: "2nd Year",
    semester: "2nd Semester",
  },
  {
    id: "3",
    name: "Summer-2024 (3rd Batch, 1st Year 1st Semester)",
    department: "Mechanical Engineering",
    year: "1st Year",
    semester: "1st Semester",
  },
]);

const fetchRoutines = async () => {
  try {
    loading.value = true;
    error.value = null; // Clear previous errors
    const response = await apiClient.get("/routines/");
    if (response.data && response.data.length > 0) {
      var routinesData = [];
      response.data.forEach((element) => {
        routinesData.push({
          name: element.name,
          slug: element.slug,
          department: element.department.department_name,
          batch: element.batch.batch_name,
          year: element.year.title,
          semester: element.semester.title,
          effective_from: element.effective_from, // Add this
          routine_year: element.routine_year, // Add this
          status: element.status?.slug || "draft",
        });
      });
      routines.value = routinesData;
    } else {
      // If routines are empty, show no routine created
      routines.value = [];
    }
  } catch (err) {
    // If there is any error, show the default/dummy routines
    error.value =
      "Failed to fetch routines: " +
      err.message +
      ". Showing default routines.";
    console.error(err);
    routines.value = dummyRoutines.value;
  } finally {
    loading.value = false;
  }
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
    console.log(semesters.value);
  } catch (error) {
    console.error("Error fetching form data:", error);
    // Fallback to static data
    formatDepartments();
    formatSemesters();
    formatBatches();
    formatYears();
  }
};

const openNewRoutineModal = async () => {
  displayModal.value = true;
  // Reset form fields when opening the modal
  newRoutine.value = {
    name: "",
    department: null,
    batch: null,
    year: null,
    semester: null,
    routine_year: null,
    effective_from: null,
    status: "draft-routine", // Always set status to draft for new routines
  };
  validationErrors.value = { name: [] }; // Initialize name as an empty array

  // Fetch form data from backend
  await fetchFormData();
};

const closeNewRoutineModal = () => {
  displayModal.value = false;
};

const formatDepartments = () => {
  departments.value = [];
};

const formatSemesters = () => {
  semesters.value = [];
};

const formatBatches = () => {
  batches.value = [];
};

const formatYears = () => {
  years.value = [];
};

const createRoutine = async () => {
  console.log("Creating routine:", newRoutine.value);
  validationErrors.value = {};
  nonFieldErrors.value = [];

  // Perform client-side validation for uniqueness before making the API call
  if (isNameUnique.value === false) {
    validationErrors.value.name = ["Routine name is not unique."];
    return;
  }

  // Validate effective_from is a future date
  if (newRoutine.value.effective_from) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const effectiveDate = new Date(newRoutine.value.effective_from);
    if (effectiveDate <= today) {
      validationErrors.value.effective_from = [
        "Effective date must be a future date.",
      ];
      return;
    }
  }

  const data = { ...newRoutine.value };
  if (data.effective_from instanceof Date) {
    const year = data.effective_from.getFullYear();
    const month = String(data.effective_from.getMonth() + 1).padStart(2, "0");
    const day = String(data.effective_from.getDate()).padStart(2, "0");
    data.effective_from = `${year}-${month}-${day}`;
  }

  try {
    const response = await apiClient.post("/routines/", data);
    // Fetch the detailed routine data after creation
    // const detailedRoutineResponse = await apiClient.get(`/routine-data/${response.data.slug}`);
    // routineStore.setRoutineData(detailedRoutineResponse.data);

    const newRoutineData = {
      name: response.data.name,
      slug: response.data.slug,
      department: response.data.department?.department_name || "",
      batch: response.data.batch?.batch_name || "",
      year: response.data.year?.title || "",
      semester: response.data.semester?.title || "",
      effective_from: response.data.effective_from,
      routine_year: response.data.routine_year,
      status: response.data.status?.slug || "draft",
    };
    routines.value.push(newRoutineData);

    closeNewRoutineModal();
    const createdRoutineSlug = response.data.slug || response.data.id;

    // If there's extracted data, save it
    if (extractedData.value.length > 0) {
      for (const entry of extractedData.value) {
        // Only save if we have the necessary IDs (either matched or manually entered)
        if (
          entry.day_id &&
          entry.timeslot_id &&
          entry.course_id &&
          entry.teacher_slug
        ) {
          try {
            await apiClient.post("/routine-data/", {
              routine: createdRoutineSlug,
              day_of_week: entry.day_id,
              time_slot: entry.timeslot_id,
              course: entry.course_id,
              teacher: entry.teacher_slug,
            });
          } catch (rdErr) {
            console.error("Failed to save routine data entry:", rdErr, entry);
            // Optionally show a toast for failed entries
          }
        }
      }
    }

    if (response.data && (response.data.slug || response.data.id)) {
      editRoutine(response.data.slug || response.data.id);
    }
  } catch (err) {
    if (err.response && err.response.status === 400) {
      const errors = err.response.data;
      if (errors.non_field_errors) {
        nonFieldErrors.value = errors.non_field_errors;
        delete errors.non_field_errors;
      }

      for (const key in errors) {
        if (!Array.isArray(errors[key])) {
          errors[key] = [errors[key]];
        }
      }
      validationErrors.value = errors;
    } else {
      console.error("Failed to create routine:", err);
    }
  }
};

const viewRoutine = (id) => {
  router.push({ name: "RoutineView", params: { slug: id } });
};

const editRoutine = async (id) => {
  try {
    const routineResponse = await apiClient.get(`/routines/${id}`);
    routineStore.setRoutineData(routineResponse.data);
    router.push({ name: "RoutineEdit", params: { slug: id } });
  } catch (error) {
    console.error("Error fetching routine data for editing:", error);
  }
};

const editRoom = async (id) => {
  try {
    // const routineResponse = await apiClient.get(`/routine-data/${id}`);
    // routineStore.setRoutineData(routineResponse.data);
    router.push({ name: "RoomEdit", params: { slug: id } });
    console.log("Editing room for routine with ID:", id);
  } catch (error) {
    console.error("Error fetching routine data for room editing:", error);
  }
};

const updateStatus = async (slug, newStatus) => {
  try {
    await apiClient.patch(`/routines/${slug}/`, { status: newStatus });
    // Refresh all routines to show status changes for other routines that may have been affected
    await fetchRoutines();
  } catch (error) {
    console.error("Error updating status:", error);
  }
};

const deleteRoutine = (id) => {
  console.log("Deleting routine with ID:", id);
  // Implement delete logic here (e.g., show a confirmation dialog, make API call)
};

onMounted(() => {
  routineStore.fetchAppSettings();
  routineStore.fetchAllStatus();
  fetchRoutines();
  formatDepartments();
  formatSemesters();
  formatBatches();
  formatYears();
});
</script>
