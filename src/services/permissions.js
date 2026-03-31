/**
 * Permission helper constants and utilities
 * Format: 'app_label.codename'
 */

// Batch permissions
export const BATCH_PERMISSIONS = {
  VIEW: 'batch.view_batch',
  ADD: 'batch.add_batch',
  CHANGE: 'batch.change_batch',
  DELETE: 'batch.delete_batch',
};

// Routine permissions
export const ROUTINE_PERMISSIONS = {
  VIEW: 'routine.view_routine',
  ADD: 'routine.add_routine',
  CHANGE: 'routine.change_routine',
  DELETE: 'routine.delete_routine',
};

// Routine data permissions
export const ROUTINE_DATA_PERMISSIONS = {
  VIEW: 'routine.view_routinedata',
  ADD: 'routine.add_routinedata',
  CHANGE: 'routine.change_routinedata',
  DELETE: 'routine.delete_routinedata',
};

// Classroom permissions
export const CLASSROOM_PERMISSIONS = {
  VIEW: 'classroom.view_classroom',
  ADD: 'classroom.add_classroom',
  CHANGE: 'classroom.change_classroom',
  DELETE: 'classroom.delete_classroom',
};

// Department permissions
export const DEPARTMENT_PERMISSIONS = {
  VIEW: 'department.view_department',
  ADD: 'department.add_department',
  CHANGE: 'department.change_department',
  DELETE: 'department.delete_department',
};

// Teacher permissions
export const TEACHER_PERMISSIONS = {
  VIEW: 'teacher_management.view_teacher',
  ADD: 'teacher_management.add_teacher',
  CHANGE: 'teacher_management.change_teacher',
  DELETE: 'teacher_management.delete_teacher',
};

// Course permissions
export const COURSE_PERMISSIONS = {
  VIEW: 'course.view_course',
  ADD: 'course.add_course',
  CHANGE: 'course.change_course',
  DELETE: 'course.delete_course',
};

// Day permissions
export const DAY_PERMISSIONS = {
  VIEW: 'days.view_day',
  ADD: 'days.add_day',
  CHANGE: 'days.change_day',
  DELETE: 'days.delete_day',
};

// TimeSlot permissions
export const TIMESLOT_PERMISSIONS = {
  VIEW: 'timeslot.view_timeslot',
  ADD: 'timeslot.add_timeslot',
  CHANGE: 'timeslot.change_timeslot',
  DELETE: 'timeslot.delete_timeslot',
};

// BatchYear permissions
export const BATCH_YEAR_PERMISSIONS = {
  VIEW: 'batch_year.view_batchyear',
  ADD: 'batch_year.add_batchyear',
  CHANGE: 'batch_year.change_batchyear',
  DELETE: 'batch_year.delete_batchyear',
};

// Semester permissions
export const SEMESTER_PERMISSIONS = {
  VIEW: 'semester.view_semester',
  ADD: 'semester.add_semester',
  CHANGE: 'semester.change_semester',
  DELETE: 'semester.delete_semester',
};

// Status permissions
export const STATUS_PERMISSIONS = {
  VIEW: 'status.view_status',
  ADD: 'status.add_status',
  CHANGE: 'status.change_status',
  DELETE: 'status.delete_status',
};

// Organization permissions
export const ORGANIZATION_PERMISSIONS = {
  VIEW: 'organization.view_organization',
  ADD: 'organization.add_organization',
  CHANGE: 'organization.change_organization',
  DELETE: 'organization.delete_organization',
};

/**
 * Check if user has a specific permission
 * Usage: hasPermisson('batch.add_batch')
 * Or use constants: hasPermission(BATCH_PERMISSIONS.ADD)
 */
export function hasPermission(authStore, permissionCodename) {
  return authStore.hasPermission(permissionCodename);
}

/**
 * Check if user can perform an action on an entity
 * Usage: canPerformAction(authStore, 'batch', 'add')
 */
export function canPerformAction(authStore, entityType, action) {
  /**
   * Maps action to permission codename
   * Supported actions: view, add, change, delete
   */
  const permissionMap = {
    view: 'view',
    add: 'add',
    change: 'change',
    edit: 'change',
    update: 'change',
    delete: 'delete',
  };

  const perm = permissionMap[action.toLowerCase()] || action;
  const permissionCodename = `${entityType}.${perm}_${entityType}`;

  return authStore.hasPermission(permissionCodename);
}
