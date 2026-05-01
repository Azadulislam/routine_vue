import { ref, computed } from "vue";

/**
 * Composable for routine table display logic
 * Handles initialization, data transformation, and rendering of routine tables
 */
export function useRoutineTable() {
  const routineData = ref(null);
  const routineCourses = ref([]);
  const routineTeachers = ref([]);

  /**
   * Calculate colspan to handle multi-credit hour courses
   * Prevents colspan from spanning over breaks
   */
  const slotColspan = (daySlots) => {
    if (!daySlots || !Array.isArray(daySlots)) return;
    let i = 0;
    while (i < daySlots.length) {
      if (daySlots[i].type === "hidden") {
        i++;
        continue;
      }
      let remainingColspan = 0;
      let tempColspan = 0;
      let colspan = daySlots[i].colspan || 1;

      // Prevent colspan from spanning over a break
      if (colspan > 1) {
        for (let j = 1; j < colspan; j++) {
          if (
            i + j < daySlots.length &&
            (daySlots[i + j].type === "break" ||
              daySlots[i + j].type === "lunch")
          ) {
            daySlots[i].colspan = j;
            remainingColspan = j - colspan;
            tempColspan = colspan - j;
            j = j + 1;
            daySlots[i + j] = {
              ...daySlots[i],
              colspan: tempColspan,
              type: "Available",
              slotIndex: daySlots[i + j]?.slotIndex || null,
              id: daySlots[i + j]?.id || null,
              start_time: daySlots[i + j]?.start_time || null,
              end_time: daySlots[i + j]?.end_time || null,
              edit: false,
            };
            if (daySlots[i + j + 1] && tempColspan > 1) {
              daySlots[i + j + 1] = { ...daySlots[i + j + 1], type: "hidden" };
            }
            continue;
          }
          if (i + j < daySlots.length) {
            if (daySlots[i + j].type) {
              daySlots[i + j].type = "hidden";
            }
          }
        }
      }

      i += colspan;
    }
  };

  /**
   * Extract unique courses and teachers from routine data
   */
  const extractCoursesAndTeachers = () => {
    const courses = new Map();
    const teachers = new Map();

    routineData.value.days?.forEach((day) => {
      day.slots.forEach((slot) => {
        const courseCode = slot.course?.course_code || slot.course?.code;
        if (slot.course && courseCode) {
          courses.set(courseCode, slot.course);
        }
        const teacherCode = slot.teacher?.teacher_code || slot.teacher?.code;
        if (slot.teacher && teacherCode) {
          teachers.set(teacherCode, slot.teacher);
        }
      });
    });

    routineCourses.value = Array.from(courses.values());
    routineTeachers.value = Array.from(teachers.values());
  };

  /**
   * Initialize routine data with provided days and timeslots
   * @param {Array} days - List of days
   * @param {Array} timeslots - List of timeslots
   * @param {Object} routineMetadata - Routine metadata (department, year, batch, semester)
   */
  const initializeRoutine = (
    days,
    timeslots,
    routineMetadata = {},
  ) => {
    const initialRoutineHead = {
      department: routineMetadata.department || null,
      year: routineMetadata.year || null,
      batch: routineMetadata.batch || null,
      semester: routineMetadata.semester || null,
    };

    const initialRoutine = days
      .map((day, dayIndex) => {
        if (!day) return null;
        const daySlots = timeslots.map((timeslot) => ({
          slotIndex: timeslot.slot_name || timeslot.id,
          type:
            timeslot.status === "Break"
              ? timeslot.slot_name?.includes("Lunch")
                ? "lunch"
                : "break"
              : "empty",
          content: timeslot.status === "Break" ? timeslot.slot_name : "",
          course: null,
          teacher: null,
          room: null,
          edit: true,
          colspan: 1,
          id: timeslot.id || timeslot.timeslot_id,
          start_time: timeslot.start_time,
          end_time: timeslot.end_time,
        }));
        return {
          day: day.name,
          status: day.status,
          id: dayIndex,
          slots: daySlots,
        };
      })
      .filter((day) => day !== null);

    routineData.value = {
      ...initialRoutineHead,
      days: initialRoutine,
    };
  };

  /**
   * Populate routine with extracted data
   * @param {Object} extractedRoutineData - Routine data with structure like {'Monday': [...], 'Tuesday': [...]}
   * @param {Array} timeslots - List of available timeslots
   * @param {Object} routineMetadata - Routine metadata
   */
  const populateRoutineFromExtractedData = (
    extractedRoutineData,
    timeslots,
    routineMetadata = {},
  ) => {
    if (!routineData.value || !routineData.value.days) {
      console.error("Routine not initialized. Call initializeRoutine first.");
      return;
    }

    // Map day names to day indices
    const dayNameMap = {
      Monday: 0,
      Tuesday: 1,
      Wednesday: 2,
      Thursday: 3,
      Friday: 4,
      Saturday: 5,
      Sunday: 6,
    };

    // Update metadata if provided
    if (routineMetadata.department)
      routineData.value.department = routineMetadata.department;
    if (routineMetadata.year)
      routineData.value.year = routineMetadata.year;
    if (routineMetadata.batch)
      routineData.value.batch = routineMetadata.batch;
    if (routineMetadata.semester)
      routineData.value.semester = routineMetadata.semester;

    // Populate slots with extracted data
    Object.entries(extractedRoutineData).forEach(([dayName, entries]) => {
      const dayIndex = dayNameMap[dayName];
      if (dayIndex === undefined) return;

      const dayData = routineData.value.days[dayIndex];
      if (!dayData) return;

      entries.forEach((entry) => {
        if (entry.slot !== undefined && entry.slot < dayData.slots.length) {
          const slot = dayData.slots[entry.slot];
          slot.type = "Available";
          slot.course = {
            code: entry.course,
            course_code: entry.course,
            name: entry.course,
            credit_hours: entry.slot_count || 1,
          };
          slot.teacher = {
            code: entry.teacher,
            teacher_code: entry.teacher,
            name: entry.teacher,
          };
          slot.room = entry.room || null;
          slot.note = entry.note || null;
          slot.colspan = entry.slot_count || 1;
          slot.edit = false; // Don't allow editing extracted routine
        }
      });

      slotColspan(dayData.slots);
    });

    extractCoursesAndTeachers();
  };

  /**
   * Create routine data structure from API response
   * @param {Array} days - List of day objects from API
   * @param {Array} timeslots - List of timeslot objects from API
   * @param {Object} routine - Routine object containing routine_data
   * @param {Object} routineMetadata - Additional metadata
   */
  const createRoutineFromAPI = (
    days,
    timeslots,
    routine,
    routineMetadata = {},
  ) => {
    const routineHead = {
      department: routine.department || routineMetadata.department || null,
      year: routine.year || routineMetadata.year || null,
      batch: routine.batch || routineMetadata.batch || null,
      semester: routine.semester || routineMetadata.semester || null,
    };

    const initialRoutineD = days
      .map((day) => {
        if (!day) return null;
        const daySlots = timeslots.map((timeslot) => {
          const routineEntry =
            routine.routine_data?.find(
              (r) =>
                parseInt(r.timeslot?.id || r.time_slot) ===
                  parseInt(timeslot.id || timeslot.timeslot_id) &&
                parseInt(r.day?.id || r.day_of_week) === parseInt(day.id) &&
                parseInt(r.status?.slug) !== "hidden-routine_data",
            ) || null;
          const course = routineEntry?.course || null;
          return {
            slotIndex: timeslot.slot_name,
            type:
              timeslot.status === "Break"
                ? timeslot.slot_name.includes("Lunch")
                  ? "lunch"
                  : "break"
                : timeslot.status,
            content: timeslot.status === "Break" ? timeslot.slot_name : "",
            course: course,
            edit: true,
            teacher: routineEntry?.teacher || null,
            room: routineEntry?.room || null,
            status: routineEntry?.status || null,
            colspan: parseInt(course?.credit_hours || 1),
            id: timeslot.id || timeslot.timeslot_id,
            start_time: timeslot.start_time,
            end_time: timeslot.end_time,
          };
        });
        slotColspan(daySlots);

        return {
          day: day.name,
          status: day.status,
          id: day.id,
          slots: daySlots,
        };
      })
      .filter((day) => day !== null);

    routineData.value = {
      ...routineHead,
      days: initialRoutineD,
    };
    extractCoursesAndTeachers();
  };

  return {
    routineData,
    routineCourses,
    routineTeachers,
    slotColspan,
    extractCoursesAndTeachers,
    initializeRoutine,
    populateRoutineFromExtractedData,
    createRoutineFromAPI,
  };
}
