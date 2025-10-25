<template>
    <div class="container mx-auto py-4">
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6">
            <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Classrooms</h2>
            
            <DataTable :value="classrooms" :loading="loading" paginator :rows="10" class="p-datatable-sm">
                <Column field="room_number" header="Room Number" sortable></Column>
                <Column field="name" header="Name" sortable></Column>
                <Column field="capacity" header="Capacity" sortable></Column>
                <Column field="building" header="Building" sortable></Column>
                <Column header="Actions">
                    <template #body="slotProps">
                        <Button label="View Routine" size="small" @click="viewRoutine('classroom', slotProps.data.classroom_id)" />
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
import Button from 'primevue/button';
import apiClient from '../axios';

const router = useRouter();

const classrooms = ref([]);
const loading = ref(false);

const fetchClassrooms = async () => {
    loading.value = true;
    try {
        const response = await apiClient.get('/classrooms/');
        classrooms.value = response.data;
    } catch (error) {
        console.error('Error fetching classrooms:', error);
    } finally {
        loading.value = false;
    }
};

const viewRoutine = (type, id) => {
    router.push(`/routinedetails?${type}=${slug}`);
};

onMounted(() => {
    fetchClassrooms();
});
</script>