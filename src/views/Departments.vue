<template>
    <div class="container mx-auto py-4">
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6">
            <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Departments</h2>
            
            <DataTable :value="departments" :loading="loading" paginator :rows="10" class="p-datatable-sm">
                <Column field="department_name" header="Name" sortable></Column>
                <Column field="department_code" header="Code" sortable></Column>
                <Column field="status" header="Status" sortable>
                    <template #body="slotProps">
                        <Tag :value="slotProps.data.status" :severity="slotProps.data.status === 'Active' ? 'success' : 'danger'"></Tag>
                    </template>
                </Column>
                <Column header="Actions">
                    <template #body="slotProps">
                        <Button label="View Routine" size="small" @click="viewRoutine('department', slotProps.data.slug)" />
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

const departments = ref([]);
const loading = ref(false);

const fetchDepartments = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/departments/');
        departments.value = response.data;
    } catch (error) {
        console.error('Error fetching departments:', error);
    } finally {
        loading.value = false;
    }
};

const viewRoutine = (type, slug) => {
    router.push(`/routinedetails?${type}=${slug}`);
};

onMounted(() => {
    fetchDepartments();
});
</script>