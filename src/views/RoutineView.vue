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
                                        'py-2 px-4 border border-gray-300': true
                                    }"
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


</template>

<script setup>
    import { ref, onMounted } from 'vue';
    import { useRoute } from 'vue-router';

    import apiClient from '../axios';

    const route = useRoute();
    const filterType = ref(null);
    const filterValue = ref(null);

    const routineData = ref([]);
    const loading = ref(false);
    
    const transformApiData = (apiData) => {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        const timeSlots = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        
        return days.map(day => {
            const dayData = { day, slots: [] };
            
            timeSlots.forEach(slotIndex => {
                const entry = apiData.find(item => 
                    item.day_of_week.name === day && item.time_slot.slot_number === slotIndex
                );
                
                if (entry) {
                    dayData.slots.push({
                        slotIndex,
                        type: 'class',
                        course: entry.course.course_code,
                        teacher: entry.teacher.teacher_code,
                        room: entry.room?.name || ''
                    });
                } else {
                    // Handle breaks and lunch
                    if (slotIndex === 4 || slotIndex === 11) {
                        dayData.slots.push({
                            slotIndex,
                            type: 'break',
                            content: 'Break'
                        });
                    } else if (slotIndex === 7) {
                        dayData.slots.push({
                            slotIndex,
                            type: 'lunch',
                            content: 'LUNCH BREAK'
                        });
                    } else {
                        dayData.slots.push({
                            slotIndex,
                            type: 'empty',
                            content: ''
                        });
                    }
                }
            });
            
            return dayData;
        });
    };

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
                routineData.value = transformApiData(response.data);
            } else {
                routineData.value = transformApiData([]);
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

