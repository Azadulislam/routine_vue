<template>
    <div class="container mx-auto py-4">
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6">
            <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Teachers</h2>
            
            <DataTable :value="teachers" :loading="loading" paginator :rows="10" class="p-datatable-sm">
                <Column field="code" header="Code" sortable></Column>
                <Column field="first_name" header="First Name" sortable></Column>
                <Column field="last_name" header="Last Name" sortable></Column>
                <Column field="email" header="Email" sortable></Column>
                <Column field="status.title" header="Status" sortable>
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status.title" :severity="slotProps.data.status.slug === 'active-teacher' ? 'success' : 'danger'"></Tag>
                    </template>
                </Column>
                <Column header="Actions">
                    <template #body="slotProps">
                        <Button label="View Routine" size="small" @click="viewRoutine('teacher', slotProps.data.slug)" />
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';
import Button from 'primevue/button';
import apiClient from '../axios';

const router = useRouter();

const teachers = ref([]);
const loading = ref(false);

const fetchTeachers = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/teachers/');
        teachers.value = response.data;
    } catch (error) {
        console.error('Error fetching teachers:', error);
    } finally {
        loading.value = false;
    }
};

const viewRoutine = (type, slug) => {
    router.push(`/routinedetails?${type}=${slug}`);
};

onMounted(() => {
    fetchTeachers();
});
</script>