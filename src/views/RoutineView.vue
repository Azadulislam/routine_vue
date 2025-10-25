<template>
    <div class="container mx-auto py-4">
        <div class="bg-white dark:bg-gray-800 rounded-lg py-6 mb-6">
            <div class="text-center mb-6">
                <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-1">Ahsania Mission University of Science & Technology</h2>
                <h3 class="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Department of Computer Science and Engineering</h3>
                <p class="text-gray-600 dark:text-gray-400">{{ getPageTitle() }}</p>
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
                                                'py-2 px-4 border border-gray-300': true
                                            }"
                                        >
                                            <div v-if="slot.type === 'Available'">
                                                {{ slot.course?.code || '' }}<br/>
                                                {{ slot.teacher?.code || '' }} <br/>
                                                <template v-if="slot.room">
                                                    Room - {{ slot.room?.room_number || '' }}
                                                </template>
                                                <span v-if="slot.note"><br>{{ slot.note }}</span>
                                            </div>
                                            <div v-else-if="slot.type === 'break' || slot.type === 'lunch'">
                                                {{ slot.content }}
                                            </div>
                                            <div v-else-if="slot.type === 'empty'">
                                                <!-- Empty slot content -->
                                            </div>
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
</template>

<script setup>
    import { ref, onMounted } from 'vue';
    import { useRoute } from 'vue-router';
    import apiClient from '../axios';
    import daysData from '../assets/days.json';
    import timeslotsData from '../assets/timeslots.json';

    const route = useRoute();
    const filterType = ref(null);
    const filterValue = ref(null);

    const routineData = ref({});
    const loading = ref(false);
    const days = ref(daysData || []);
    const timeslots = ref(timeslotsData || []);

    const slotColspan = (daySlots) => {
        if (!daySlots || !Array.isArray(daySlots)) return;
        let i = 0;
        while (i < daySlots.length) {
            if (daySlots[i].type === 'hidden') {
                i++;
                continue;
            }
            let remainingColspan = 0;
            let tempColspan = 0;
            let colspan = daySlots[i].colspan || 1;

            // Prevent colspan from spanning over a break
            if (colspan > 1) {
                for (let j = 1; j < colspan; j++) {
                    if (i + j < daySlots.length && (daySlots[i + j].type === 'break' || daySlots[i + j].type === 'lunch')) {
                        daySlots[i].colspan = j;
                        remainingColspan = j - colspan;
                        tempColspan = colspan - j;
                        console.log(daySlots[i + j]);
                        j = j + 1;
                        daySlots[i + j] = { ...daySlots[i], colspan: tempColspan, type: 'Available',  slotIndex: daySlots[i + j]?.slotIndex || null, id: daySlots[i + j]?.id || null, start_time: daySlots[i + j]?.start_time || null, end_time: daySlots[i + j]?.end_time || null, edit: false };
                        console.log(daySlots[i + j]);
                        if(daySlots[i + j + 1] && tempColspan > 1){
                            daySlots[i + j + 1] = { ...daySlots[i + j + 1], type: 'hidden'};
                        }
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

    const initializeRoutineData = (apiData) => {
        const routine = { routine_data: apiData }; // Mocking the structure from Pinia store
        const initialRoutineD = days.value.map((day, dayIndex) => {
            if (!day) return null;
            const daySlots = timeslots.value.map((timeslot, timeslotIndex) => {
                const entry = routine.routine_data?.find(r => parseInt(r.time_slot) === parseInt(timeslot.id) && parseInt(r.day_of_week) === parseInt(day.id));
                const course = entry?.course || null;
                return {
                    slotIndex: timeslot.slot_name,
                    type: entry ? 'Available' : (timeslot.status === 'Break' ? (timeslot.slot_name.includes('Lunch') ? 'lunch' : 'break') : 'empty'),
                    content: timeslot.status === 'Break' ? timeslot.slot_name : '',
                    course: course,
                    teacher: entry?.teacher || null,
                    room: entry?.room || null,
                    colspan: parseInt(course?.credit_hours || 1),
                    id: timeslot.id,
                    start_time: timeslot.start_time,
                    end_time: timeslot.end_time,
                }
            });
            slotColspan(daySlots);
            
            return {
                day: day.name,
                status: day.status,
                id: day.id,
                slots: daySlots
            };
        }).filter(day => day !== null);

        routineData.value = {
            days: initialRoutineD
        };
    };

    const fetchFilteredRoutines = async () => {
        if (!filterType.value || !filterValue.value) {
            initializeRoutineData([]);
            return;
        }
        
        loading.value = true;
        try {
            let url = '/routine-data/filtered/';
            url += `?${filterType.value}=${filterValue.value}`;
            
            const response = await apiClient.get(url);
            
            if (response.data && response.data.length > 0) {
                initializeRoutineData(response.data);
            } else {
                initializeRoutineData([]);
            }
        } catch (error) {
            console.error('Error fetching filtered routines:', error);
            initializeRoutineData([]);
        } finally {
            loading.value = false;
        }
    };

    const getPageTitle = () => {
        if (filterType.value === 'teacher') {
            const teacherSlug = filterValue.value;
            const formattedName = teacherSlug
                .split('-')
                .slice(0, -1)
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
            return `Teacher Routine - ${formattedName}`;
        } else if (filterType.value === 'department') {
            return `Department Routine - ${filterValue.value}`;
        } else if (filterType.value === 'classroom') {
            return `Classroom Routine - ${filterValue.value}`;
        }
        return 'Class Routine Fall-2025 (1st Batch, 3rd Year 1st Semester)';
    };

    onMounted(() => {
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