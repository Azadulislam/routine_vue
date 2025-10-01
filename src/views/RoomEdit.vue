<template>
    <div class="container mx-auto py-4">
        <div class="bg-white rounded-lg py-6 mb-6">
            <div class="text-center mb-6">
                <h2 class="text-2xl font-bold text-gray-800 mb-1">Ahsania Mission University of Science & Technology</h2>
                <h3 class="text-xl font-semibold text-gray-700 mb-2">Department of Computer Science and Engineering</h3>
                <p class="text-gray-600">Class Routine Fall-2025 (1st Batch, 3rd Year 1st Semester)</p>
                <p class="text-gray-500 text-sm">(Effective from 18-08-2025)</p>
            </div>

            <div class="overflow-x-auto">
                <table class="min-w-full bg-white border border-gray-300 border-collapse routineTable">
                    <thead>
                        <tr class="bg-gray-100">
                            <th rowspan="2" class="day-time-cell py-2 px-4 border border-gray-300 text-sm font-semibold text-gray-700 relative overflow-hidden">
                                <span class="day-text">Day</span>
                                <span class="time-text">Time</span>
                            </th>
                            <th v-for="timeslot in timeslots" :key="timeslot.timeslot_id" class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">{{ timeslot.slot_name }}</th>
                        </tr>
                        <tr class="bg-gray-100">
                            <th v-for="timeslot in timeslots" :key="timeslot.timeslot_id" class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">{{ timeslot.start_time.substring(0, 5) }}-{{ timeslot.end_time.substring(0, 5) }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template v-if="routineData && routineData.length">
                            <tr v-for="(dayData, dayIndex) in routineData" :key="dayIndex">
                                <template  v-if="dayData.status !== 'Weekend'">
                                    <td class="py-2 px-4 border border-gray-300 font-medium">{{ dayData.day }}</td>
                                    <template v-for="(slot, ) in dayData.slots" :key="slot.timeslot_id">
                                        <td
                                            v-if="slot.type !== 'hidden'"
                                            :colspan="slot.colspan || 1"
                                            :class="{
                                                'bg-yellow-100 text-center font-medium': slot.type === 'break',
                                                'bg-blue-100 text-center font-medium': slot.type === 'lunch',
                                                'relative group': slot.type === 'class' || slot.type === 'empty',
                                                'py-2 px-4 border border-gray-300': true
                                            }"
                                            @click="(slot.type === 'class' || slot.type === 'empty') && openEditModal(dayIndex, slot.timeslot_id)"
                                        >
                                            <div v-if="slot.type === 'class'">
                                                {{ slot.course }} <br/>
                                                {{ slot.teacher }} <br/>
                                                {{ slot.room }}
                                                <span v-if="slot.note"><br>{{ slot.note }}</span>
                                            </div>
                                            <div v-else-if="slot.type === 'break' || slot.type === 'lunch'">
                                                {{ slot.content }}
                                            </div>
                                            <div v-else-if="slot.type === 'empty'">
                                                <!-- Empty slot content -->
                                            </div>
                                            <i class="pi pi-pencil absolute top-1 right-1 text-gray-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200" v-if="slot.type === 'class' || slot.type === 'empty'"></i>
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
                    <div class="bg-white shadow-md rounded-lg">
                        <div class="bg-gray-200 px-4 py-3 rounded-t-lg">
                            <h5 class="text-lg font-semibold text-gray-800">Faculty Members</h5>
                        </div>
                        <div class="p-4">
                            <ul class="list-disc pl-5 text-gray-700">
                                <li>MAH - Md. Ariful Haque, Assistant Professor, IPE, RUET</li>
                                <li>NH - Md Nazmul Hossain, Lecturer, CSE, AMUST</li>
                                <li>SI - Sakib Imtiaz, Lecturer, CSE, AMUST</li>
                                <li>MTI - Md. Touhidul Islam, Lecturer, CSE, AMUST</li>
                                <li>SIA - Saniul Islam Anik, Lecturer, CSE, AMUST</li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div class="w-full md:w-1/2 px-4">
                    <div class="bg-white shadow-md rounded-lg">
                        <div class="bg-gray-200 px-4 py-3 rounded-t-lg">
                            <h5 class="text-lg font-semibold text-gray-800">Course List</h5>
                        </div>
                        <div class="p-4">
                            <ul class="list-disc pl-5 text-gray-700">
                                <li>CSE 3100 - Web Based Application Lab/Project</li>
                                <li>CSE 3101 - Database Systems</li>
                                <li>CSE 3102 - Database Systems Sessional</li>
                                <li>CSE 3103 - Data Communication</li>
                                <li>CSE 3104 - Data Communication Sessional</li>
                                <li>CSE 3105 - Microprocessors and Assembly Language</li>
                                <li>CSE 3106 - Microprocessors and Assembly Language Sessional</li>
                                <li>CSE 3108 - Technical Writing and Presentation Sessional</li>
                                <li>Math 3101 - Mathematics-V</li>
                                <li>Hum 3101 - Industrial Law and Safety Management</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <Dialog v-model:visible="isEditModalVisible" modal header="Edit Slot" :style="{ width: '350px' }">
        <div class="p-fluid">
            
            <div class="field mb-4">
                <label for="room" class="font-bold block mb-2">Room</label>
                <Select id="room" v-model="editedSlot.room" :options="classrooms" optionLabel="name" optionValue="code" placeholder="Select a Room" class="w-full" @change="roomError = ''" />
                <Message v-if="roomError" severity="error" variant="simple">{{ roomError }}</Message>
            </div>
        </div>
        <template #footer>
            <Button label="Cancel" icon="pi pi-times" class="p-button-text" @click="closeEditModal" />
            <Button label="Save" icon="pi pi-check" @click="saveEditedSlot" />
        </template>
    </Dialog>
</template>

<script setup>
    import { ref, onMounted } from 'vue';
    import Dialog from 'primevue/dialog';
    import Select from 'primevue/select';
    import Button from 'primevue/button';
    import Message from 'primevue/message';
    import apiClient from '../axios';
    import daysData from '../assets/days.json';
    import timeslotsData from '../assets/timeslots.json';

    const isEditModalVisible = ref(false);
    const editedSlot = ref(null);
    const currentDayIndex = ref(null);
    const currentTimeslotId = ref(null);

    const roomError = ref('');

    const days = ref(daysData || []);
    const timeslots = ref(timeslotsData || []);

    const routineData = ref([]);

    // Function to initialize routineData based on days and timeslots
    const initializeRoutineData = () => {
        const initialRoutine = days.value.map(day => {
            if (!day) return null; // Defensive check
            const daySlots = timeslots.value.map(timeslot => ({
                slotIndex: timeslot.slot_name, // Using slot_name as slotIndex for now
                type: timeslot.status === 'Break' ? (timeslot.slot_name.includes('Lunch') ? 'lunch' : 'break') : 'empty',
                content: timeslot.status === 'Break' ? timeslot.slot_name : '',
                course: null,
                teacher: null,
                room: null,
                colspan: 1, // Default colspan
                timeslot_id: timeslot.timeslot_id,
                start_time: timeslot.start_time,
                end_time: timeslot.end_time,
            }));
            return {
                day: day.name,
                status: day.status, // Add status here
                id: day.id, // Add status here
                slots: daySlots
            };
        }).filter(day => day !== null); // Filter out null entries
        routineData.value = initialRoutine;
    };

    // Call initializeRoutineData on component setup
    initializeRoutineData();

    const classrooms = ref([
        { name: 'Room - 201', code: '201' },
        { name: 'Room - 202', code: '202' },
        { name: 'Room - 204', code: '204' },
        { name: 'Room - 301', code: '301' },
        { name: 'Room - 305', code: '305' },
        { name: 'Room - 402', code: '402' },
    ]);

    

    const openEditModal = (dayIdx, timeslotId) => {
        currentDayIndex.value = dayIdx;
        currentTimeslotId.value = timeslotId;
        const dayData = routineData.value[dayIdx];
        const slotToEdit = dayData.slots.find(slot => slot.timeslot_id === timeslotId);
        editedSlot.value = {
            room: slotToEdit.room || null,
        };
        isEditModalVisible.value = true;
    };

    const saveEditedSlot = async () => {
        roomError.value = '';

        let hasError = false;
        if (!editedSlot.value.room) {
            roomError.value = 'Room is required.';
            hasError = true;
        }

        if (hasError) {
            return;
        }

        // Ensure currentDayIndex.value and currentTimeslotId.value are valid before proceeding
        if (currentDayIndex.value === null || currentTimeslotId.value === null) {
            console.error('Error: currentDayIndex or currentTimeslotId is null.');
            // Optionally, display a global error message to the user
            return;
        }

        const dayData = routineData.value[currentDayIndex.value];
        const slot = dayData.slots.find(s => s.timeslot_id === currentTimeslotId.value);

        if (!dayData || !slot) {
            console.error('Error: dayData or slot not found.');
            // Optionally, display a global error message to the user
            return;
        }

        try {
            const response = await apiClient.post('/routine-data/', {
                day_of_week: dayData.id,
                timeslot: slot.timeslot_id,
                room: editedSlot.value.room,
            });

            slot.room = editedSlot.value.room;
            // If the slot was empty, change its type to 'class'
            if (slot.type === 'empty' && slot.room) {
                slot.type = 'class';
            }
            isEditModalVisible.value = false;
            editedSlot.value = null;
            currentDayIndex.value = null;
            currentTimeslotId.value = null;
            clearErrors();
        } catch (error) {
            if (error.response && error.response.data) {
                const backendErrors = error.response.data;
                for (const field in backendErrors) {
                    if (Object.hasOwnProperty.call(backendErrors, field)) {
                        const messages = Array.isArray(backendErrors[field]) ? backendErrors[field].join(', ') : backendErrors[field];
                        if (field === 'room') {
                            roomError.value = messages;
                        } else if (field === 'timeslot') {
                            console.error(`Backend error for timeslot: ${messages}`);
                        }
                    }
                }
            } else {
                // Handle generic error or display a global message
                console.error('An unexpected error occurred:', error);
                // Optionally, set a general error message if you have a global message component
            }
        }
    };

    const clearErrors = () => {
        roomError.value = '';
    };

    const closeEditModal = () => {
        isEditModalVisible.value = false;
        editedSlot.value = null;
        currentDayIndex.value = null;
        currentTimeslotId.value = null;
        clearErrors();
    };

</script>