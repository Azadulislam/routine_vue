<template>
    <div class="container mx-auto py-4">
        <Toast />
        <div class="bg-white dark:bg-gray-800 rounded-lg py-6 mb-6">
            <div class="text-center mb-6">
                <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-1">Ahsania Mission University of Science & Technology</h2>
                <h3 class="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Department of Computer Science and Engineering</h3>
                <p class="text-gray-600 dark:text-gray-400">Class Routine Fall-2025 (1st Batch, 3rd Year 1st Semester)</p>
                <p class="text-gray-500 dark:text-gray-500 text-sm">(Effective from 18-08-2025)</p>
            </div>
            <div class="overflow-x-auto">
                <table class="min-w-full bg-white dark:bg-gray-800 border border-gray-300 border-collapse routineTable">
                    <thead>
                        <tr class="bg-gray-100 dark:bg-gray-700">
                            <th rowspan="2" class="day-time-cell py-2 px-4 border border-gray-300 text-sm font-semibold text-gray-700 dark:text-gray-200 relative overflow-hidden">
                                <span class="day-text">Day</span>
                                <span class="time-text">Time</span>
                            </th>
                            <th v-for="timeslot in timeslots" :key="timeslot.timeslot_id" class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700 dark:text-gray-200">{{ timeslot.slot_name }}</th>
                        </tr>
                        <tr class="bg-gray-100 dark:bg-gray-700">
                            <th v-for="timeslot in timeslots" :key="timeslot.timeslot_id" class="py-2 px-4 border border-gray-300 text-center text-sm font-semibold text-gray-700 dark:text-gray-200">{{ timeslot.start_time.substring(0, 5) }}-{{ timeslot.end_time.substring(0, 5) }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <template v-if="routineData?.days?.length">
                            <tr v-for="(dayData, dayIndex) in routineData.days" :key="dayIndex">
                                <template  v-if="dayData.status !== 'Weekend'">
                                    <td class="py-2 px-4 border border-gray-300 font-medium">{{ dayData.day }}</td>
                                    <template v-for="(slot, ) in dayData.slots" :key="slot.timeslot_id">
                                        <td
                                            v-if="slot.type !== 'hidden'"
                                            :colspan="slot.colspan || 1"
                                            :class="{
                                                'bg-yellow-100 text-center font-medium dark:bg-yellow-600': slot.type === 'break',
                                                'bg-blue-100 text-center font-medium dark:bg-blue-600': slot.type === 'lunch',
                                                'relative group': slot.type === 'Available' || slot.type === 'empty',
                                                'py-2 px-4 border border-gray-300': true
                                            }"
                                        >
                                            <div v-if="slot.type === 'Available'">
                                                {{ slot.course?.course_code || slot.course }}<br/>
                                                {{ slot.teacher?.teacher_code || slot.teacher }} <br/>
                                                <template v-if="slot.room">
                                                    Room - {{ slot.room?.room_number || slot.room }}
                                                </template>
                                                <span v-if="slot.note"><br>{{ slot.note }}</span>
                                            </div>
                                            <div v-else-if="slot.type === 'break' || slot.type === 'lunch'">
                                                {{ slot.content }}
                                            </div>
                                            <div v-else-if="slot.type === 'empty'">
                                                <!-- Empty slot content -->
                                            </div>
                                            <i @click="(slot.type === 'Available' || slot.type === 'empty') && openEditModal(dayData.id, slot.id)" class="pi pi-pencil absolute top-1 right-1 text-gray-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200" v-if="(slot.type === 'Available' || slot.type === 'empty') && slot.edit"></i>
                                            <i class="pi pi-trash absolute top-1 right-6 text-red-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10" v-if="(slot.course || slot.teacher || slot.room) && slot.edit" @click.stop="clearSlot(dayData.id, slot.id)"></i>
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
                            <h5 class="text-lg font-semibold text-gray-800 dark:text-gray-200">Faculty Members</h5>
                        </div>
                        <div class="p-4">
                            <ul class="list-disc pl-5 text-gray-700 dark:text-gray-300">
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
                    <div class="bg-white dark:bg-gray-700 shadow-md rounded-lg">
                        <div class="bg-gray-200 dark:bg-gray-600 px-4 py-3 rounded-t-lg">
                            <h5 class="text-lg font-semibold text-gray-800 dark:text-gray-200">Course List</h5>
                        </div>
                        <div class="p-4">
                            <ul class="list-disc pl-5 text-gray-700 dark:text-gray-300">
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

    <Dialog v-model:visible="isEditModalVisible" modal header="Edit Slot" :style="{ width: '350px' }" @hide="closeEditModal">
        <div class="p-fluid">
            <div class="field mb-4">
                <label for="course" class="font-bold block mb-2">Course</label>
                    <Select id="course" v-model="editedSlot.course" :options="courses" optionLabel="name" optionValue="code" placeholder="Select a Course" class="w-full" @change="courseError = ''" :loading="loadingCourses" optionDisabled="disabled">
                    <template #option="slotProps">
                        <div class="flex flex-col">
                            <span>{{ slotProps.option.name }}</span>
                            <small :class="{
                                'text-green-800': slotProps.option.status === 'Available',
                                'text-red-800': slotProps.option.status !== 'Available'
                            }">{{ slotProps.option.status }}</small>
                        </div>
                    </template>
                </Select>
                <Message v-if="courseError" severity="error" variant="simple">{{ courseError }}</Message>
            </div>
            <div class="field mb-4">
                <label for="teacher" class="font-bold block mb-2">Teacher</label>
                <Select id="teacher" v-model="editedSlot.teacher" :options="teachers" optionLabel="name" optionValue="code" placeholder="Select a Teacher" class="w-full" @change="teacherError = ''" optionDisabled="disabled">
                    <template #option="slotProps">
                        <div class="flex flex-col">
                            <span>{{ slotProps.option.name }}</span>
                            <small :class="{
                                'text-green-800': slotProps.option.status.slug === 'active-teacher',
                                'text-red-800': slotProps.option.status.slug !== 'active-teacher'
                            }">{{ slotProps.option.status.title }}</small>
                        </div>
                    </template>
                </Select>
                <Message v-if="teacherError" severity="error" variant="simple">{{ teacherError }}</Message>
            </div>
            <!-- New general error message -->
            <Message v-if="generalError" severity="error" variant="simple">{{ generalError }}</Message>
        </div>
        <template #footer>
            <Button label="Cancel" icon="pi pi-times" class="p-button-text" @click="closeEditModal" />
            <Button label="Save" icon="pi pi-check" @click="saveEditedSlot" />
        </template>
    </Dialog>
</template>

<script setup>
    import { ref, onMounted, watch } from 'vue';
    import { useRoute } from 'vue-router';
    import { useRoutineStore } from '../stores/routine';
    import Dialog from 'primevue/dialog';
    import Select from 'primevue/select';
    import Button from 'primevue/button';
    import Message from 'primevue/message';
    import Toast from 'primevue/toast';
    import { useToast } from 'primevue/usetoast';
    import apiClient from '../axios';
    import daysData from '../assets/days.json';
    import timeslotsData from '../assets/timeslots.json';

    const isEditModalVisible = ref(false);
    const loadingCourses = ref(false);
    const editedSlot = ref(null);
    const currentDayIndex = ref(null);
    const currentTimeslotId = ref(null);

    const routineStore = useRoutineStore(); // Initialize the store
    const route = useRoute();
    const toast = useToast();
    const routineSlug = route.params.slug; // Get slug from route
    


    const courseError = ref('');
    const teacherError = ref('');
    const generalError = ref('');
    const routineData = ref([]);
    const slotToEdit = ref(null);
    const days = ref(daysData || []);
    const timeslots = ref(timeslotsData || []);
    const courses = ref([]); 
    

    // Function to initialize routineData based on days and timeslots
    const initializeRoutine = () => {
        const initialRoutineHead = ref({
            department: null,
            year: null,
            batch: null,
            semester: null,
        })
        const initialRoutine = days.value.map((day, dayIndex) => {
            if (!day) return null; // Defensive check
            const daySlots = timeslots.value.map((timeslot, timeslotIndex) => ({
                    slotIndex: timeslot.slot_name, // Using slot_name as slotIndex for now
                    type: timeslot.status === 'Break' ? (timeslot.slot_name.includes('Lunch') ? 'lunch' : 'break') : 'empty',
                    content: timeslot.status === 'Break' ? timeslot.slot_name : '',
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
                slots: daySlots
            };
        }).filter(day => day !== null); // Filter out null entries
        routineData.value = {
            ...initialRoutineHead.value,
            days: initialRoutine
        };
    };
    const initializeRoutineData = () => {
        const routineHead = ref({
            department: routineStore.routineData?.department || null,
            year: routineStore.routineData?.year || null,
            batch: routineStore.routineData?.batch || null,
            semester: routineStore.routineData?.semester || null,
        })
        const routine = routineStore.routineData;
        const initialRoutineD = days.value.map((day, dayIndex) => {
            if (!day) return null; // Defensive check
            const daySlots = timeslots.value.map((timeslot, timeslotIndex) => {
                const course = routine.routine_data?.find(r => parseInt(r.time_slot) === parseInt(timeslot.id) && parseInt(r.day_of_week) === parseInt(day.id))?.course || null;
                return {
                    slotIndex: timeslot.slot_name, // Using slot_name as slotIndex for now
                    type: timeslot.status === 'Break' ? (timeslot.slot_name.includes('Lunch') ? 'lunch' : 'break') : timeslot.status,
                    content: timeslot.status === 'Break' ? timeslot.slot_name : '',
                    course: course || null,
                    edit: true,
                    teacher: routine.routine_data?.find(r => parseInt(r.time_slot) === parseInt(timeslot.id) && parseInt(r.day_of_week) === parseInt(day.id))?.teacher || null,
                    room: routine.routine_data?.find(r => parseInt(r.time_slot) === parseInt(timeslot.id) && parseInt(r.day_of_week) === parseInt(day.id))?.room || null,
                    colspan: parseInt(course?.credit_hours || 1),
                    id: timeslot.id, // Assign timeslot index as id
                    start_time: timeslot.start_time,
                    end_time: timeslot.end_time,
                }
            });
            // console.log('daySlots', daySlots)
            slotColspan(daySlots);
            
            return {
                day: day.name,
                status: day.status,
                id: day.id,
                slots: daySlots
            };
        }).filter(day => day !== null); // Filter out null entries
        routineData.value = {
            ...routineHead.value,
            days: initialRoutineD
        };
    };

    const teachers = ref([]);
    const getCourse = async () =>{
        loadingCourses.value = true;
        const routine = routineStore.routineData;
        if (routine && routine.department && routine.year && routine.semester && routine.batch) {
            try {
                const response = await apiClient.post('/courses/get_courses_for_routine/', {
                    department: routine.department.slug,
                    year: routine.year.slug,
                    semester: routine.semester.slug,
                    batch: routine.batch.slug,
                    timeslot: currentTimeslotId.value,
                    day_of_week: currentDayIndex.value,
                });
                courses.value = response.data.map(course => ({
                    name: `${course.code} - ${course.name} - ${parseInt(course.credit_hours || 1)}`,
                    code: course.id,
                    id: course.code,
                    course_code: course.code,
                    credit_hours: parseInt(course.credit_hours || 1),
                    status: course.status,
                    disabled: course.status !== 'Available' && slotToEdit.value.course?.id !== course.id,
                    teachers: course.teachers
                }));
                console.log(courses)
            } catch (error) {
                console.error('Error fetching courses:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: error.response.data.error , life: 3000 });
            } finally {
                loadingCourses.value = false;
            }
        } else {
            fetchRoutine();
            toast.add({ severity: 'warn', summary: 'Warning', detail: 'Routine not fully created. Cannot fetch courses.', life: 3000 });
            loadingCourses.value = false;
        }
    }
    watch(() => editedSlot.value?.course, (newCourseId) => {
        teachers.value = [];
        if (editedSlot.value) {
            editedSlot.value.teacher = null; // Reset teacher when course changes
        }
        if (newCourseId) {
            const selectedCourse = courses.value.find(c => c.code === newCourseId);
            if (selectedCourse && selectedCourse.teachers) {
                teachers.value = selectedCourse.teachers.map(t => ({
                    name: `${t.first_name} ${t.last_name}`,
                    code: t.slug,
                    slug: t.code,
                    teacher_code: t.code,
                    status: t.status,
                    disabled: t.status?.slug !== 'active-teacher'
                }));

                if (teachers.value.length === 1) {
                    if (editedSlot.value) {
                        editedSlot.value.teacher = teachers.value[0].code;
                    }
                }
            }
        }
    });                        

    const openEditModal = async (dayId, timeslotId) => {
        currentDayIndex.value = dayId;
        currentTimeslotId.value = timeslotId;
        const dayData = routineData.value.days.find(day => day.id === dayId);
        if (!dayData) {
            console.error('Error: dayData not found.');
            // Optionally, display a global error message to the user
            return;
        }
        slotToEdit.value = dayData.slots.find(slot => slot.id === timeslotId);
        await getCourse();
        editedSlot.value = {
            course: slotToEdit.value.course?.id || slotToEdit.value.course,
            teacher: slotToEdit.value.teacher?.slug || slotToEdit.value.teacher,
        };
        isEditModalVisible.value = true;
    };
    const slotColspan = (daySlots) => {
        if (!daySlots || !Array.isArray(daySlots)) return;
        let i = 0;
        let tempColspan = 0;
        while (i < daySlots.length) {
            const colspan = daySlots[i].colspan || 1;
            let remainingColspan = 0;
            if (colspan > 1) {
                for (let j = 1; j < colspan; j++) {
                    if(daySlots[i + j].type === 'break' || daySlots[i + j].type === 'lunch'){
                        daySlots[i].colspan = j;
                        remainingColspan = j - colspan;
                        tempColspan = colspan - j;
                        j = j + 1;
                        daySlots[i + j] = { ...daySlots[i], colspan: tempColspan, type: 'Available',  slotIndex: daySlots[i + j]?.slotIndex || null, id: daySlots[i + j]?.id || null, start_time: daySlots[i + j]?.start_time || null, end_time: daySlots[i + j]?.end_time || null, edit: false };
                        if(daySlots[i + j + 1] && tempColspan > 1){
                            daySlots[i + j + 1] = { ...daySlots[i + j + 1], type: 'hidden'};
                        }
                        console.log(daySlots[i + j])
                        continue;
                    }
                    if (i + j < daySlots.length) {
                        if(daySlots[i + j].type){
                            daySlots[i + j].type = 'hidden';
                        }
                    }
                }
            }
            i += colspan;
        }
    }
    const saveEditedSlot = async () => {
        courseError.value = '';
        teacherError.value = '';

        let hasError = false;
        if (!editedSlot.value.course) {
            courseError.value = 'Course is required.';
            hasError = true;
        }
        if (!editedSlot.value.teacher) {
            teacherError.value = 'Teacher is required.';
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
        const dayData = routineData.value.days.find(day => day.id === currentDayIndex.value);
        const slot = dayData.slots.find(s => s.id === currentTimeslotId.value);
        if (!dayData || !slot) {
            console.error('Error: dayData or slot not found.');
            // Optionally, display a global error message to the user
            return;
        }

        const selectedCourse = courses.value.find(c => c.code === editedSlot.value.course);
        const currentSlotIndex = dayData.slots.indexOf(slot);

        if (selectedCourse && selectedCourse.credit_hours > 1) {
            const originalColspan = slot.colspan || 1;
            let availableSlots = 0;
            for (let i = 1; i <= selectedCourse.credit_hours; i++) {
                const nextSlotIndex = currentSlotIndex + i;
                if (nextSlotIndex >= dayData.slots.length) {
                    generalError.value = `Course with ${selectedCourse.credit_hours} credit hours exceeds the available time slots.`;
                    return;
                }
                
                const nextSlot = dayData.slots[nextSlotIndex];
                if (nextSlot && nextSlot.type !== 'break' && nextSlot.type !== 'lunch') {
                    if (nextSlot.course && nextSlot.course.id !== slot.course.id ) {
                        generalError.value = `Next time slot is booked. Cannot save course with ${selectedCourse.credit_hours} credit hours.`;
                        return;
                    }
                    availableSlots++;
                }
            }
            if (availableSlots < selectedCourse.credit_hours - 1) {
                generalError.value = `Not enough available slots for course with ${selectedCourse.credit_hours} credit hours.`;
                return;
            }
        }

        try {
            // console.log('routine', routineStore.routineData);
            const response = await apiClient.post('/routine-data/', {
                day_of_week: dayData.id,
                time_slot: slot.id,
                course: editedSlot.value.course,
                teacher: editedSlot.value.teacher,
                routine: routineStore.routineData?.slug,
            });
            const selectedCourse = courses.value.find(c => c.code === editedSlot.value.course);
            const selectedTeacher = teachers.value.find(t => t.code === editedSlot.value.teacher);

            slot.course = selectedCourse ? { name: selectedCourse.name, code: selectedCourse.code, course_code: selectedCourse.course_code } : null;
            slot.teacher = selectedTeacher ? { teacher_name: selectedTeacher.name, code: selectedTeacher.code, teacher_code: selectedTeacher.teacher_code } : null;
            // If the slot was empty, change its type to 'class'
            if (slot.type === 'empty' && (slot.course || slot.teacher)) {
                slot.type = 'Available';
            }
            slot.colspan = selectedCourse.credit_hours || 1;
            slotColspan(dayData.slots);     
            isEditModalVisible.value = false;
            editedSlot.value = null;
            currentDayIndex.value = null;
            currentTimeslotId.value = null;
            clearErrors();
            toast.add({ severity: 'success', summary: 'Success', detail: 'Slot updated successfully.', life: 3000 });
        } catch (error) {
            if (error.response && error.response.data) {
                const backendErrors = error.response.data;
                for (const field in backendErrors) {
                    if (Object.hasOwnProperty.call(backendErrors, field)) {
                        const messages = Array.isArray(backendErrors[field]) ? backendErrors[field].join(', ') : backendErrors[field];
                        if (field === 'course') {
                            courseError.value = messages;
                        } else if (field === 'teacher') {
                            teacherError.value = messages;
                        } else { // Handle any other backend error field
                            console.error(`Backend error for ${field}: ${messages}`);
                            generalError.value = `${field}: ${messages}`;
                        }
                    }
                }
            } else {
                // Handle generic error or display a global message
                console.error('An unexpected error occurred:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'An unexpected error occurred while saving the slot.', life: 3000 });
            }
        }
    };

    const clearErrors = () => {
        courseError.value = '';
        teacherError.value = '';
        generalError.value = '';
    };
    initializeRoutine();

    const clearSlot = async (dayId, timeslotId) => {
        if (!confirm('Are you sure you want to clear this slot?')) {
            return;
        }

        try {
            await apiClient.delete('/routine-data/delete_slot/', {
                data: {
                    day_of_week: dayId,
                    time_slot: timeslotId,
                    routine: routineStore.routineData?.slug,
                }
            });

            const dayData = routineData.value.days.find(day => day.id === dayId);
            const slot = dayData.slots.find(s => s.id === timeslotId);

            if (slot) {
                const originalColspan = slot.colspan || 1;
                slot.course = null;
                slot.teacher = null;
                slot.room = null;
                slot.type = 'empty';
                slot.colspan = 1;

                // Restore hidden slots
                const currentSlotIndex = dayData.slots.indexOf(slot);
                for (let i = 1; i < originalColspan; i++) {
                    const nextSlotIndex = currentSlotIndex + i;
                    if (nextSlotIndex < dayData.slots.length) {
                        const nextSlot = dayData.slots[nextSlotIndex];
                        if (nextSlot.type === 'hidden') {
                            nextSlot.type = 'empty';
                        }
                    }
                }
                slotColspan(dayData.slots);
            }

            toast.add({ severity: 'success', summary: 'Success', detail: 'Slot cleared successfully.', life: 3000 });
        } catch (error) {
            console.error('Error clearing slot:', error);
            toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to clear slot.', life: 3000 });
        }
    };

    const closeEditModal = () => {
        isEditModalVisible.value = false;
        editedSlot.value = null;
        currentDayIndex.value = null;
        currentTimeslotId.value = null;
        clearErrors();
    };
    const fetchRoutine = async () => {
        try {
            const routineResponse = await apiClient.get(`/routines/${routineSlug}`);
            // console.log(routineResponse.data);
            // singleRoutine.value = routineResponse.data;
            routineStore.setRoutineData(routineResponse.data);
            initializeRoutineData();
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }
    
    onMounted(async () => {
        if (!routineStore.routineData || (Array.isArray(routineStore.routineData) && routineStore.routineData.length === 0)) {
            fetchRoutine();
        }else{
            initializeRoutineData();
        }
    });
</script>