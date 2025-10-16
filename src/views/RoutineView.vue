<template>
    <div class="container mx-auto py-4">
        <div class="bg-white rounded-lg py-6 mb-6">
            <div class="text-center mb-6">
                <h2 class="text-2xl font-bold text-gray-800 mb-1">Ahsania Mission University of Science & Technology</h2>
                <h3 class="text-xl font-semibold text-gray-700 mb-2">Department of Computer Science and Engineering</h3>
                <p class="text-gray-600">{{ getPageTitle() }}</p>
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
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">1st</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">2nd</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">3rd</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">Break</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">4th</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">5th</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">Break</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">6th</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">7th</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">8th</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">Break</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">9th</th>
                        </tr>
                        <tr class="bg-gray-100">
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">9:00-9:50</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">9:50-10:40</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">10:40-11:30</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">11:30-11:45</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">11:45-12:35</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">12:35-1:25</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">1:25-2:30</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">2:30-3:20</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">3:20-4:10</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">4:10-5:00</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">5:00-5:10</th>
                            <th class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700">5:10-6:00</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(dayData, dayIndex) in routineData" :key="dayIndex">
                            <td class="py-2 px-4 border border-gray-300 font-medium">{{ dayData.day }}</td>
                            <template v-for="(slot, slotIndex) in dayData.slots" :key="slotIndex">
                                <td
                                    v-if="slot.type !== 'hidden'"
                                    :colspan="slot.colspan || 1"
                                    :class="{
                                        'bg-yellow-100 text-center font-medium': slot.type === 'break',
                                        'bg-blue-100 text-center font-medium': slot.type === 'lunch',
                                        'relative group': slot.type === 'class' || slot.type === 'empty',
                                        'py-2 px-4 border border-gray-300': true
                                    }"
                                    @click="(slot.type === 'class' || slot.type === 'empty') && openEditModal(dayIndex, slotIndex)"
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
                        </tr>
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
                <label for="course" class="font-bold block mb-2">Course</label>
                <Dropdown id="course" v-model="editedSlot.course" :options="courses" optionLabel="name" optionValue="code" placeholder="Select a Course" class="w-full" />
            </div>
            <div class="field mb-4">
                <label for="teacher" class="font-bold block mb-2">Teacher</label>
                <Dropdown id="teacher" v-model="editedSlot.teacher" :options="teachers" optionLabel="name" optionValue="code" placeholder="Select a Teacher" class="w-full" />
            </div>
            <div class="field mb-4">
                <label for="room" class="font-bold block mb-2">Room</label>
                <Dropdown id="room" v-model="editedSlot.room" :options="classrooms" optionLabel="name" optionValue="code" placeholder="Select a Room" class="w-full" />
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
    import { useRoute } from 'vue-router';
    import Dialog from 'primevue/dialog';
    import Dropdown from 'primevue/dropdown';
    import Button from 'primevue/button';
    import apiClient from '../axios';

    const route = useRoute();
    const filterType = ref(null);
    const filterValue = ref(null);

    const routineData = ref([]);
    const loading = ref(false);
    
    const fetchFilteredRoutines = async () => {
        if (!filterType.value || !filterValue.value) {
            routineData.value = dummyRoutineData.value;
            return;
        }
        
        loading.value = true;
        try {
            let url = '/routine-data/filtered/';
            url += `?${filterType.value}=${filterValue.value}`;
            
            const response = await apiClient.get(url);
            if (response.data && response.data.length > 0) {
                routineData.value = response.data;
            } else {
                routineData.value = [];
            }
        } catch (error) {
            console.error('Error fetching filtered routines:', error);
            routineData.value = dummyRoutineData.value;
        } finally {
            loading.value = false;
        }
    };

    const getPageTitle = () => {
        if (filterType.value === 'teacher') {
            return `Teacher Routine - ${filterValue.value}`;
        } else if (filterType.value === 'department') {
            return `Department Routine - ${filterValue.value}`;
        } else if (filterType.value === 'classroom') {
            return `Classroom Routine - ${filterValue.value}`;
        }
        return 'Class Routine Fall-2025 (1st Batch, 3rd Year 1st Semester)';
    };
    
    const dummyRoutineData = ref([
    {
        day: 'Monday',
        slots: [
        { slotIndex: 1, type: 'empty', content: '', colspan: 3 },
        { slotIndex: 4, type: 'break', content: 'Break' },
        { slotIndex: 5, type: 'class', course: 'CSE 3103', teacher: 'MTI', room: '202' },
        { slotIndex: 6, type: 'class', course: 'CSE 3105', teacher: 'SIA', room: '202' },
        { slotIndex: 7, type: 'lunch', content: 'LUNCH BREAK' },
        { slotIndex: 8, type: 'class', course: 'CSE 3100', teacher: '', room: '', colspan: 2 },
        { slotIndex: 10, type: 'empty', content: '' },
        { slotIndex: 11, type: 'break', content: 'BREAK' },
        { slotIndex: 12, type: 'empty', content: '' },
        ]
    },
    {
        day: 'Tuesday',
        slots: [
        { slotIndex: 1, type: 'class', course: 'Hum 3101', teacher: 'MAH', room: '202' },
        { slotIndex: 2, type: 'class', course: 'CSE 3101', teacher: 'NH', room: '202' },
        { slotIndex: 3, type: 'class', course: 'Math 3101', teacher: 'SI', room: '202' },
        { slotIndex: 4, type: 'break', content: 'Break' },
        { slotIndex: 5, type: 'class', course: 'CSE 3104', teacher: 'MTI', room: '402', note: '(Every alternate week)', colspan: 2 },
        { slotIndex: 7, type: 'lunch', content: 'LUNCH BREAK' },
        { slotIndex: 8, type: 'class', course: 'CSE 3104', teacher: 'MTI', room: '402' },
        { slotIndex: 9, type: 'class', course: 'Math 3101', teacher: 'SI', room: '201' },
        { slotIndex: 10, type: 'empty', content: '' },
        { slotIndex: 11, type: 'break', content: 'BREAK' },
        { slotIndex: 12, type: 'class', course: 'CSE 3106', teacher: 'SIA', room: '305' },
        ]
    },
    {
        day: 'Wednesday',
        slots: [
        { slotIndex: 1, type: 'empty', content: '', colspan: 3 },
        { slotIndex: 4, type: 'break', content: 'Break' },
        { slotIndex: 5, type: 'empty', content: '', colspan: 2 },
        { slotIndex: 7, type: 'lunch', content: 'LUNCH BREAK' },
        { slotIndex: 8, type: 'class', course: 'CSE 3101', teacher: 'NH', room: '204' },
        { slotIndex: 9, type: 'class', course: 'CSE 3106', teacher: 'SIA', room: '305' },
        { slotIndex: 10, type: 'empty', content: '' },
        { slotIndex: 11, type: 'break', content: 'BREAK' },
        { slotIndex: 12, type: 'empty', content: '' },
        ]
    },
    {
        day: 'Thursday',
        slots: [
        { slotIndex: 1, type: 'class', course: 'Hum 3101', teacher: 'MAH', room: '202' },
        { slotIndex: 2, type: 'class', course: 'CSE 3101', teacher: 'NH', room: '202' },
        { slotIndex: 3, type: 'empty', content: '' },
        { slotIndex: 4, type: 'break', content: 'Break' },
        { slotIndex: 5, type: 'class', course: 'CSE 3108', teacher: 'SI', room: '305', note: '(Every alternate week)', colspan: 2 },
        { slotIndex: 7, type: 'lunch', content: 'LUNCH BREAK' },
        { slotIndex: 8, type: 'class', course: 'CSE 3108', teacher: 'SI', room: '305' },
        { slotIndex: 9, type: 'class', course: 'Math 3101', teacher: 'SI', room: '301' },
        { slotIndex: 10, type: 'empty', content: '' },
        { slotIndex: 11, type: 'break', content: 'BREAK' },
        { slotIndex: 12, type: 'empty', content: '' },
        ]
    },
    {
        day: 'Friday',
        slots: [
        { slotIndex: 1, type: 'class', course: 'CSE 3105', teacher: 'SIA', room: '301' },
        { slotIndex: 2, type: 'class', course: 'CSE 3103', teacher: 'MTI', room: '301' },
        { slotIndex: 3, type: 'empty', content: '' },
        { slotIndex: 4, type: 'break', content: 'Break' },
        { slotIndex: 5, type: 'class', course: 'CSE 3103', teacher: 'MTI', room: '301', colspan: 2 },
        { slotIndex: 7, type: 'lunch', content: 'LUNCH BREAK' },
        { slotIndex: 8, type: 'empty', content: '', colspan: 2 },
        { slotIndex: 10, type: 'empty', content: '' },
        { slotIndex: 11, type: 'break', content: 'BREAK' },
        { slotIndex: 12, type: 'empty', content: '' },
        ]
    },
    ]);

    const isEditModalVisible = ref(false);
    const editedSlot = ref(null);
    const currentDayIndex = ref(null);
    const currentSlotIndex = ref(null);

    const teachers = ref([
    { name: 'Md. Ariful Haque', code: 'MAH' },
    { name: 'Md Nazmul Hossain', code: 'NH' },
    { name: 'Sakib Imtiaz', code: 'SI' },
    { name: 'Md. Touhidul Islam', code: 'MTI' },
    { name: 'Saniul Islam Anik', code: 'SIA' },
    ]);

    const classrooms = ref([
    { name: 'Room - 201', code: '201' },
    { name: 'Room - 202', code: '202' },
    { name: 'Room - 204', code: '204' },
    { name: 'Room - 301', code: '301' },
    { name: 'Room - 305', code: '305' },
    { name: 'Room - 402', code: '402' },
    ]);

    const courses = ref([
    { name: 'Web Based Application Lab/Project', code: 'CSE 3100' },
    { name: 'Database Systems', code: 'CSE 3101' },
    { name: 'Database Systems Sessional', code: 'CSE 3102' },
    { name: 'Data Communication', code: 'CSE 3103' },
    { name: 'Data Communication Sessional', code: 'CSE 3104' },
    { name: 'Microprocessors and Assembly Language', code: 'CSE 3105' },
    { name: 'Microprocessors and Assembly Language Sessional', code: 'CSE 3106' },
    { name: 'Technical Writing and Presentation Sessional', code: 'CSE 3108' },
    { name: 'Mathematics-V', code: 'Math 3101' },
    { name: 'Industrial Law and Safety Management', code: 'Hum 3101' },
    ]);

    const openEditModal = (dayIdx, slotIdx) => {
    currentDayIndex.value = dayIdx;
    currentSlotIndex.value = slotIdx;
    const slotToEdit = routineData.value[dayIdx].slots[slotIdx];
    editedSlot.value = {
        course: slotToEdit.course || null,
        teacher: slotToEdit.teacher || null,
        room: slotToEdit.room || null,
    };
    isEditModalVisible.value = true;
    };

    const saveEditedSlot = () => {
    if (currentDayIndex.value !== null && currentSlotIndex.value !== null) {
        const slot = routineData.value[currentDayIndex.value].slots[currentSlotIndex.value];
        slot.course = editedSlot.value.course;
        slot.teacher = editedSlot.value.teacher;
        slot.room = editedSlot.value.room;
        // If the slot was empty, change its type to 'class'
        if (slot.type === 'empty' && (slot.course || slot.teacher || slot.room)) {
        slot.type = 'class';
        }
    }
    isEditModalVisible.value = false;
    editedSlot.value = null;
    currentDayIndex.value = null;
    currentSlotIndex.value = null;
    };

    const closeEditModal = () => {
    isEditModalVisible.value = false;
    editedSlot.value = null;
    currentDayIndex.value = null;
    currentSlotIndex.value = null;
    };

    onMounted(() => {
        // Check for URL parameters
        if (route.query.teacher) {
            filterType.value = 'teacher';
            filterValue.value = route.query.teacher;
        } else if (route.query.department) {
            filterType.value = 'department';
            filterValue.value = route.query.department;
        } else if (route.query.classroom) {
            filterType.value = 'classroom';
            filterValue.value = route.query.classroom;
        }
        
        fetchFilteredRoutines();
    });
</script>

