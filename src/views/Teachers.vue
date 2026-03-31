<template>
    <div class="container mx-auto py-4">
        <div class="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-100">Teachers</h2>
                    <p class="text-sm text-gray-500 dark:text-gray-400">Manage your institution's faculty members</p>
                </div>
                <Button label="New Teacher" icon="pi pi-plus" severity="primary" @click="openNew" />
            </div>
            
            <DataTable :value="teachers" :loading="loading" paginator :rows="10" 
                class="p-datatable-sm custom-table" responsiveLayout="scroll"
                stripedRows :rowsPerPageOptions="[5, 10, 20, 50]">
                <Column field="code" header="Code" sortable class="font-semibold"></Column>
                <Column field="first_name" header="Name" sortable>
                    <template #body="slotProps">
                        {{ slotProps.data.first_name }} {{ slotProps.data.last_name }}
                    </template>
                </Column>
                <Column field="email" header="Email" sortable></Column>
                <Column field="phone" header="Phone"></Column>
                <Column field="department.department_name" header="Department" sortable></Column>
                <Column field="status.title" header="Status" sortable>
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status?.title" 
                            :severity="getStatusSeverity(slotProps.data.status?.slug)"></Tag>
                    </template>
                </Column>
                <Column header="Actions" :exportable="false" style="min-width:12rem">
                    <template #body="slotProps">
                        <div class="flex gap-2">
                            <Button icon="pi pi-calendar" text rounded severity="info" v-tooltip.top="'View Routine'"
                                @click="viewRoutine('teacher', slotProps.data.slug)" />
                            <Button icon="pi pi-pencil" text rounded severity="warning" v-tooltip.top="'Edit Teacher'"
                                @click="editTeacher(slotProps.data)" />
                            <Button icon="pi pi-trash" text rounded severity="danger" v-tooltip.top="'Delete Teacher'"
                                @click="confirmDeleteTeacher(slotProps.data)" />
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>

        <!-- Teacher Dialog -->
        <Dialog v-model:visible="teacherDialog" :header="teacher.teacher_id ? 'Update Teacher' : 'New Teacher'" 
            :modal="true" class="p-fluid max-w-2xl w-full" dismissableMask>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div class="field">
                    <label for="first_name" class="font-bold block mb-2">First Name</label>
                    <InputText id="first_name" v-model.trim="teacher.first_name" required="true" 
                        :class="{'p-invalid': submitted && !teacher.first_name}" placeholder="Enter first name" />
                    <small class="p-error" v-if="submitted && !teacher.first_name">First name is required.</small>
                </div>
                <div class="field">
                    <label for="last_name" class="font-bold block mb-2">Last Name</label>
                    <InputText id="last_name" v-model.trim="teacher.last_name" placeholder="Enter last name" />
                </div>
                <div class="field">
                    <label for="code" class="font-bold block mb-2">Teacher Code</label>
                    <InputText id="code" v-model.trim="teacher.code" required="true"
                        :class="{'p-invalid': submitted && !teacher.code}" placeholder="e.g. T001" />
                    <small class="p-error" v-if="submitted && !teacher.code">Code is required.</small>
                </div>
                <div class="field">
                    <label for="email" class="font-bold block mb-2">Email</label>
                    <InputText id="email" v-model.trim="teacher.email" required="true"
                        :class="{'p-invalid': submitted && !teacher.email}" placeholder="example@email.com" />
                    <small class="p-error" v-if="submitted && !teacher.email">Email is required.</small>
                </div>
                <div class="field">
                    <label for="phone" class="font-bold block mb-2">Phone</label>
                    <InputText id="phone" v-model.trim="teacher.phone" placeholder="Enter phone number" />
                </div>
                <div class="field">
                    <label for="title" class="font-bold block mb-2">Title</label>
                    <InputText id="title" v-model.trim="teacher.title" placeholder="e.g. Senior Lecturer" />
                </div>
                <div class="field">
                    <label for="department" class="font-bold block mb-2">Department</label>
                    <Dropdown id="department" v-model="teacher.department" :options="departments" optionLabel="department_name" 
                        optionValue="department_id" placeholder="Select a Department" filter showClear />
                </div>
                <div class="field">
                    <label for="status" class="font-bold block mb-2">Status</label>
                    <Dropdown id="status" v-model="teacher.status" :options="statuses" optionLabel="title" 
                        optionValue="id" placeholder="Select a Status" filter showClear />
                </div>
                <div class="field md:col-span-2">
                    <label for="hire_date" class="font-bold block mb-2">Hire Date</label>
                    <Calendar id="hire_date" v-model="teacher.hire_date" dateFormat="yy-mm-dd" showIcon iconDisplay="input" />
                </div>
            </div>
            <template #footer>
                <Button label="Cancel" icon="pi pi-times" text @click="hideDialog" />
                <Button label="Save" icon="pi pi-check" :loading="saving" @click="saveTeacher" />
            </template>
        </Dialog>

        <ConfirmDialog />
        <Toast />
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import Dropdown from 'primevue/dropdown';
import Calendar from 'primevue/calendar';
import ConfirmDialog from 'primevue/confirmdialog';
import Toast from 'primevue/toast';
import apiClient from '../axios';

const router = useRouter();
const toast = useToast();
const confirm = useConfirm();

const teachers = ref([]);
const departments = ref([]);
const statuses = ref([]);
const loading = ref(false);
const saving = ref(false);
const teacherDialog = ref(false);
const submitted = ref(false);
const teacher = ref({});

const getStatusSeverity = (slug) => {
    switch (slug) {
        case 'active-teacher':
            return 'success';
        case 'on-leave-teacher':
            return 'warning';
        case 'retired-teacher':
            return 'danger';
        default:
            return 'info';
    }
};

const fetchTeachers = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/teachers/');
        teachers.value = response.data;
    } catch (error) {
        console.error('Error fetching teachers:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load teachers', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const fetchDropdownData = async () => {
    try {
        const [deptRes, statusRes] = await Promise.all([
            apiClient.get('/departments/'),
            apiClient.get('/status/?type=teacher')
        ]);
        departments.value = deptRes.data;
        statuses.value = statusRes.data;
    } catch (error) {
        console.error('Error fetching dropdown data:', error);
    }
};

const openNew = () => {
    teacher.value = {
        first_name: '',
        last_name: '',
        code: '',
        email: '',
        phone: '',
        title: '',
        department: null,
        status: statuses.value.find(s => s.slug === 'active-teacher')?.id || null,
        hire_date: null
    };
    submitted.value = false;
    teacherDialog.value = true;
};

const hideDialog = () => {
    teacherDialog.value = false;
    submitted.value = false;
};

const editTeacher = (data) => {
    // We need to fetch the full teacher data or prepare it from the list
    // List serializer might have nested objects, but save needs IDs
    teacher.value = { 
        ...data,
        department: data.department?.department_id || data.department,
        status: data.status?.id || data.status
    };
    teacherDialog.value = true;
};

const saveTeacher = async () => {
    submitted.value = true;

    if (teacher.value.first_name.trim() && teacher.value.code.trim() && teacher.value.email.trim()) {
        saving.value = true;
        
        // Format date for backend if needed
        let payload = { ...teacher.value };
        if (payload.hire_date instanceof Date) {
            payload.hire_date = payload.hire_date.toISOString().split('T')[0];
        }

        try {
            if (teacher.value.teacher_id) {
                await apiClient.put(`/teachers/${teacher.value.teacher_id}/`, payload);
                toast.add({ severity: 'success', summary: 'Successful', detail: 'Teacher Updated', life: 3000 });
            } else {
                await apiClient.post('/teachers/', payload);
                toast.add({ severity: 'success', summary: 'Successful', detail: 'Teacher Created', life: 3000 });
            }

            teacherDialog.value = false;
            teacher.value = {};
            fetchTeachers();
        } catch (error) {
            console.error('Error saving teacher:', error);
            const detail = error.response?.data ? Object.values(error.response.data).flat().join(', ') : 'Failed to save teacher';
            toast.add({ severity: 'error', summary: 'Error', detail: detail, life: 5000 });
        } finally {
            saving.value = false;
        }
    }
};

const confirmDeleteTeacher = (data) => {
    confirm.require({
        message: 'Are you sure you want to delete ' + data.first_name + '?',
        header: 'Confirm',
        icon: 'pi pi-exclamation-triangle',
        acceptClass: 'p-button-danger',
        accept: async () => {
            try {
                await apiClient.delete(`/teachers/${data.teacher_id}/`);
                fetchTeachers();
                toast.add({ severity: 'success', summary: 'Successful', detail: 'Teacher Deleted', life: 3000 });
            } catch (error) {
                console.error('Error deleting teacher:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete teacher', life: 3000 });
            }
        }
    });
};

const viewRoutine = (type, slug) => {
    router.push(`/routinedetails?${type}=${slug}`);
};

onMounted(() => {
    fetchTeachers();
    fetchDropdownData();
});
</script>

<style scoped>
.custom-table :deep(.p-datatable-thead > tr > th) {
    background-color: var(--p-content-hover-background);
}
</style>