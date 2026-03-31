<template>
  <div class="permission-management">
    <div class="header">
      <h1>Permission Management</h1>
      <p class="subtitle">Manage user permissions and groups</p>
    </div>

    <!-- Tab View -->
    <TabView class="tab-container">
      <!-- Users Tab -->
      <TabPanel header="Users" leftIcon="pi pi-users">
        <div class="tab-content">
          <div class="users-section">
            <div class="section-header">
              <h2>User Permissions</h2>
              <Button
                icon="pi pi-refresh"
                @click="loadUsers"
                text
                outlined
                severity="secondary"
                loading-icon="pi pi-spin pi-spinner"
                :loading="loadingUsers"
              />
            </div>

            <!-- Users List -->
            <DataTable
              v-if="users.length > 0"
              :value="users"
              striped-rows
              responsive-layout="scroll"
              class="users-table"
              :loading="loadingUsers"
              paginator
              :rows="10"
              v-model:filters="userFilters"
              :global-filter-fields="['username', 'email', 'first_name', 'last_name']"
            >
              <template #header>
                <div class="table-header">
                  <span class="p-input-icon-left w-full">
                    <i class="pi pi-search"></i>
                    <InputText
                      v-model="userFilters['global'].value"
                      placeholder="Search users..."
                      class="w-full"
                    />
                  </span>
                </div>
              </template>

              <Column field="username" header="Username" sortable style="width: 15%"></Column>
              <Column field="email" header="Email" sortable style="width: 20%"></Column>
              <Column field="first_name" header="First Name" sortable style="width: 12%"></Column>
              <Column field="last_name" header="Last Name" sortable style="width: 12%"></Column>
              <Column header="Role" style="width: 12%">
                <template #body="slotProps">
                  <Tag
                    v-if="slotProps.data.is_superuser"
                    value="Superuser"
                    severity="danger"
                    icon="pi pi-shield"
                  />
                  <Tag
                    v-else-if="slotProps.data.is_staff"
                    value="Staff"
                    severity="warning"
                    icon="pi pi-user-edit"
                  />
                  <Tag v-else value="User" severity="info" icon="pi pi-user" />
                </template>
              </Column>
              <Column header="Actions" style="width: 15%">
                <template #body="slotProps">
                  <Button
                    icon="pi pi-pencil"
                    @click="selectUser(slotProps.data)"
                    rounded
                    text
                    severity="primary"
                    v-tooltip.top="'Edit Permissions'"
                  />
                </template>
              </Column>
            </DataTable>

            <div v-else class="empty-state">
              <i class="pi pi-inbox"></i>
              <p>No users found</p>
            </div>
          </div>
        </div>
      </TabPanel>

      <!-- Groups Tab -->
      <TabPanel header="Groups" leftIcon="pi pi-sitemap">
        <div class="tab-content">
          <div class="groups-section">
            <div class="section-header">
              <h2>User Groups</h2>
              <Button
                icon="pi pi-plus"
                @click="openNewGroupDialog"
                label="New Group"
                severity="success"
              />
            </div>

            <!-- Groups List -->
            <DataTable
              v-if="groups.length > 0"
              :value="groups"
              striped-rows
              responsive-layout="scroll"
              class="groups-table"
              :loading="loadingGroups"
              paginator
              :rows="10"
            >
              <Column field="name" header="Group Name" sortable style="width: 25%"></Column>
              <Column header="Members" style="width: 20%">
                <template #body="slotProps">
                  <span class="badge">{{ slotProps.data.user_count || 0 }}</span>
                </template>
              </Column>
              <Column header="Permissions" style="width: 25%">
                <template #body="slotProps">
                  <span class="badge">{{ slotProps.data.permissions?.length || 0 }}</span>
                </template>
              </Column>
              <Column header="Actions" style="width: 30%">
                <template #body="slotProps">
                  <Button
                    icon="pi pi-pencil"
                    @click="editGroup(slotProps.data)"
                    rounded
                    text
                    severity="primary"
                    v-tooltip.top="'Edit Group'"
                  />
                  <Button
                    icon="pi pi-trash"
                    @click="deleteGroup(slotProps.data)"
                    rounded
                    text
                    severity="danger"
                    v-tooltip.top="'Delete Group'"
                  />
                </template>
              </Column>
            </DataTable>

            <div v-else class="empty-state">
              <i class="pi pi-inbox"></i>
              <p>No groups found</p>
              <Button
                icon="pi pi-plus"
                @click="openNewGroupDialog"
                label="Create First Group"
                outlined
              />
            </div>
          </div>
        </div>
      </TabPanel>
    </TabView>

    <!-- User Permissions Dialog -->
    <Dialog
      v-model:visible="userDialog"
      :header="`Manage Permissions - ${selectedUser?.username}`"
      :modal="true"
      class="permission-dialog"
      dismissableMask
    >
      <div v-if="selectedUser" class="user-detail">
        <!-- User Info -->
        <div class="user-info">
          <div class="info-row">
            <span class="label">Username:</span>
            <span class="value">{{ selectedUser.username }}</span>
          </div>
          <div class="info-row">
            <span class="label">Email:</span>
            <span class="value">{{ selectedUser.email }}</span>
          </div>
          <div class="info-row">
            <span class="label">Full Name:</span>
            <span class="value"
              >{{ selectedUser.first_name }} {{ selectedUser.last_name }}</span
            >
          </div>
        </div>

        <Divider />

        <!-- Groups Assignment -->
        <div class="section">
          <h3>Groups</h3>
          <MultiSelect
            v-model="selectedUserGroups"
            :options="groups"
            option-label="name"
            option-value="id"
            placeholder="Assign groups..."
            display="chip"
            class="w-full"
            filter
          />
          <p class="hint">User inherits permissions from assigned groups</p>
        </div>

        <Divider />

        <!-- Direct Permissions -->
        <div class="section">
          <h3>Direct Permissions</h3>
          <div v-if="selectedUser.user_permissions?.length > 0" class="grouped-permissions-view">
            <div
              v-for="(perms, app) in groupedUserDirectPermissions"
              :key="app"
              class="direct-perm-group"
            >
              <h4 class="app-label">{{ app }}</h4>
              <div class="perms-chips">
                <Tag
                  v-for="perm in perms"
                  :key="perm.id"
                  :value="perm.codename"
                  severity="secondary"
                  class="perm-tag"
                />
              </div>
            </div>
          </div>
          <p v-else class="hint">User has no direct permissions</p>
        </div>
      </div>

      <template #footer>
        <Button
          label="Cancel"
          @click="userDialog = false"
          text
          severity="secondary"
        />
        <Button
          label="Save Changes"
          @click="saveUserPermissions"
          :loading="savingUser"
          severity="primary"
        />
      </template>
    </Dialog>

    <!-- Group Dialog -->
    <Dialog
      v-model:visible="groupDialog"
      :header="isNewGroup ? 'Create New Group' : `Edit Group - ${editingGroup?.name}`"
      :modal="true"
      class="group-dialog"
      dismissableMask
    >
      <div v-if="editingGroup" class="group-form">
        <div class="form-group">
          <label>Group Name</label>
          <InputText
            v-model="editingGroup.name"
            placeholder="Enter group name"
            class="w-full"
            autofocus
          />
        </div>

        <Divider />

        <div class="form-group">
          <div class="flex-header">
            <label>Permissions</label>
            <div class="bulk-actions">
              <Button
                label="Clear All"
                text
                size="small"
                severity="secondary"
                @click="selectedGroupPerms = []"
                v-if="selectedGroupPerms.length > 0"
              />
            </div>
          </div>
          
          <div class="permissions-selector">
            <div
              v-for="(permGroup, appName) in groupedPermissions"
              :key="appName"
              class="permission-group"
            >
              <div class="group-title-row">
                <h4>{{ appName }}</h4>
                <Button
                  :label="isAllGroupSelected(permGroup) ? 'Deselect All' : 'Select All'"
                  text
                  size="small"
                  @click="toggleGroupSelection(permGroup)"
                />
              </div>
              <div class="permission-checkboxes">
                <div
                  v-for="perm in permGroup"
                  :key="perm.id"
                  class="checkbox-item"
                  @click="togglePermissionManual(perm.id)"
                >
                  <Checkbox
                    v-model="selectedGroupPerms"
                    :value="perm.id"
                    @click.stop
                  />
                  <span class="perm-label">{{ perm.codename }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button
          label="Cancel"
          @click="groupDialog = false"
          text
          severity="secondary"
        />
        <Button
          label="Delete"
          v-if="!isNewGroup"
          @click="confirmDeleteGroup"
          severity="danger"
          text
        />
        <Button
          :label="isNewGroup ? 'Create Group' : 'Update Group'"
          @click="saveGroup"
          :loading="savingGroup"
          severity="primary"
        />
      </template>
    </Dialog>

    <!-- Confirmation Dialog -->
    <ConfirmDialog />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import { FilterMatchMode } from '@primevue/core/api';
import { useAuthStore } from '../stores/auth';
import apiClient from '../axios';

const toast = useToast();
const confirm = useConfirm();
const authStore = useAuthStore();

// State
const users = ref([]);
const groups = ref([]);
const permissions = ref([]);
const selectedUser = ref(null);
const selectedUserGroups = ref([]);
const editingGroup = ref(null);
const selectedGroupPerms = ref([]);

// UI State
const userDialog = ref(false);
const groupDialog = ref(false);
const isNewGroup = ref(false);
const loadingUsers = ref(false);
const loadingGroups = ref(false);
const savingUser = ref(false);
const savingGroup = ref(false);

const userFilters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
});

// Computed
const groupedPermissions = computed(() => {
  const grouped = {};
  permissions.value.forEach((perm) => {
    const app = perm.content_type.app_label;
    if (!grouped[app]) {
      grouped[app] = [];
    }
    grouped[app].push(perm);
  });
  return grouped;
});

const groupedUserDirectPermissions = computed(() => {
  if (!selectedUser.value?.user_permissions) return {};
  const grouped = {};
  selectedUser.value.user_permissions.forEach((perm) => {
    const app = perm.content_type.app_label;
    if (!grouped[app]) {
      grouped[app] = [];
    }
    grouped[app].push(perm);
  });
  return grouped;
});

// Methods
async function loadUsers() {
  loadingUsers.value = true;
  try {
    const response = await apiClient.get('/auth/admin/users/');
    users.value = response.data || [];
  } catch (error) {
    console.error('Failed to load users:', error);
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to load users',
      life: 3000,
    });
  } finally {
    loadingUsers.value = false;
  }
}

async function loadGroups() {
  loadingGroups.value = true;
  try {
    const response = await apiClient.get('/auth/admin/groups/');
    groups.value = response.data || [];
  } catch (error) {
    console.error('Failed to load groups:', error);
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to load groups',
      life: 3000,
    });
  } finally {
    loadingGroups.value = false;
  }
}

async function loadPermissions() {
  try {
    const response = await apiClient.get('/auth/admin/permissions/');
    permissions.value = response.data || [];
  } catch (error) {
    console.error('Failed to load permissions:', error);
  }
}

function selectUser(user) {
  selectedUser.value = user;
  selectedUserGroups.value = user.groups?.map((g) => g.id) || [];
  userDialog.value = true;
}

async function saveUserPermissions() {
  savingUser.value = true;
  try {
    await apiClient.put(`/auth/admin/users/${selectedUser.value.id}/`, {
      groups: selectedUserGroups.value,
    });
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: 'User permissions updated',
      life: 3000,
    });
    userDialog.value = false;
    loadUsers();
  } catch (error) {
    console.error('Failed to save user permissions:', error);
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to save user permissions',
      life: 3000,
    });
  } finally {
    savingUser.value = false;
  }
}

function openNewGroupDialog() {
  isNewGroup.value = true;
  editingGroup.value = { name: '', permissions: [] };
  selectedGroupPerms.value = [];
  groupDialog.value = true;
}

function editGroup(group) {
  isNewGroup.value = false;
  editingGroup.value = { ...group };
  selectedGroupPerms.value = group.permissions?.map((p) => p.id) || [];
  groupDialog.value = true;
}

function togglePermissionManual(permId) {
  const index = selectedGroupPerms.value.indexOf(permId);
  if (index > -1) {
    selectedGroupPerms.value.splice(index, 1);
  } else {
    selectedGroupPerms.value.push(permId);
  }
}

function isAllGroupSelected(permGroup) {
  return permGroup.every(p => selectedGroupPerms.value.includes(p.id));
}

function toggleGroupSelection(permGroup) {
  const allIds = permGroup.map(p => p.id);
  if (isAllGroupSelected(permGroup)) {
    // Remove all
    selectedGroupPerms.value = selectedGroupPerms.value.filter(id => !allIds.includes(id));
  } else {
    // Add missing
    allIds.forEach(id => {
      if (!selectedGroupPerms.value.includes(id)) {
        selectedGroupPerms.value.push(id);
      }
    });
  }
}

async function saveGroup() {
  if (!editingGroup.value.name) {
    toast.add({ severity: 'error', summary: 'Error', detail: 'Group name is required', life: 3000 });
    return;
  }

  savingGroup.value = true;
  try {
    const payload = {
      name: editingGroup.value.name,
      permissions: selectedGroupPerms.value,
    };

    if (isNewGroup.value) {
      await apiClient.post('/auth/admin/groups/', payload);
      toast.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Group created successfully',
        life: 3000,
      });
    } else {
      await apiClient.put(`/auth/admin/groups/${editingGroup.value.id}/`, payload);
      toast.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Group updated successfully',
        life: 3000,
      });
    }

    groupDialog.value = false;
    loadGroups();
  } catch (error) {
    console.error('Failed to save group:', error);
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to save group',
      life: 3000,
    });
  } finally {
    savingGroup.value = false;
  }
}

function confirmDeleteGroup() {
  confirm.require({
    message: `Are you sure you want to delete the group "${editingGroup.value.name}"? This action cannot be undone.`,
    header: 'Confirm Deletion',
    icon: 'pi pi-exclamation-triangle',
    acceptClass: 'p-button-danger',
    accept: () => deleteGroup(editingGroup.value),
  });
}

async function deleteGroup(group) {
  try {
    await apiClient.delete(`/auth/admin/groups/${group.id}/`);
    toast.add({
      severity: 'success',
      summary: 'Deleted',
      detail: 'Group deleted successfully',
      life: 3000,
    });
    groupDialog.value = false;
    loadGroups();
  } catch (error) {
    console.error('Failed to delete group:', error);
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to delete group',
      life: 3000,
    });
  }
}

// Lifecycle
onMounted(async () => {
  // Check if user is admin
  if (!authStore.isSuperAdmin && !authStore.isOrgAdmin) {
    toast.add({
      severity: 'error',
      summary: 'Forbidden',
      detail: 'You do not have permission to access this page',
      life: 3000,
    });
    // Redirect to home
    setTimeout(() => {
      window.location.href = '/';
    }, 2000);
    return;
  }

  loadUsers();
  loadGroups();
  loadPermissions();
});
</script>

<style scoped>
.permission-management {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--p-text-color);
  margin: 0;
  letter-spacing: -0.025em;
}

.subtitle {
  color: var(--p-text-muted-color);
  margin: 0.5rem 0 0 0;
  font-size: 1.1rem;
}

.tab-container {
  margin-top: 2rem;
  background: transparent;
}

:deep(.p-tabview-panels) {
  background: transparent;
  padding: 1.5rem 0;
}

.tab-content {
  background: var(--p-content-background);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid var(--p-content-border-color);
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.section-header h2 {
  font-size: 1.5rem;
  margin: 0;
  font-weight: 700;
  color: var(--p-text-color);
}

/* Tables */
.users-table :deep(.p-datatable-header),
.groups-table :deep(.p-datatable-header) {
  background: transparent;
  padding: 0 0 1.5rem 0;
  border: none;
}

.table-header {
  display: flex;
  align-items: center;
  width: 100%;
}

.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--p-primary-100);
  color: var(--p-primary-700);
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  min-width: 2.5rem;
}

.dark .badge {
  background: var(--p-primary-900);
  color: var(--p-primary-100);
}

.empty-state {
  text-align: center;
  padding: 4rem 1rem;
  color: var(--p-text-muted-color);
}

.empty-state i {
  font-size: 4rem;
  margin-bottom: 1.5rem;
  display: block;
  opacity: 0.5;
}

/* Dialogs */
:deep(.p-dialog-header) {
  background: var(--p-content-background);
  color: var(--p-text-color);
  font-weight: 700;
}

:deep(.p-dialog-content) {
  background: var(--p-content-background);
  padding-top: 1rem;
}

:deep(.p-dialog-footer) {
  background: var(--p-content-background);
  padding: 1.5rem;
}

.user-detail,
.group-form {
  padding: 0;
}

.user-info {
  background: var(--p-content-hover-background);
  padding: 1.25rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  border: 1px solid var(--p-content-border-color);
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--p-content-border-color);
}

.info-row:last-child {
  border-bottom: none;
}

.label {
  font-weight: 600;
  color: var(--p-text-muted-color);
  font-size: 0.9rem;
}

.value {
  color: var(--p-text-color);
  font-weight: 600;
}

.section h3 {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0 0 1.25rem 0;
  color: var(--p-text-color);
}

/* Grouped Direct Permissions */
.grouped-permissions-view {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.direct-perm-group {
  border: 1px solid var(--p-content-border-color);
  border-radius: 8px;
  padding: 1rem;
}

.app-label {
  font-size: 0.8rem;
  text-transform: uppercase;
  color: var(--p-primary-color);
  margin: 0 0 0.75rem 0;
  letter-spacing: 0.05em;
  font-weight: 700;
}

.perms-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.perm-tag {
  font-size: 0.75rem;
  font-weight: 600;
}

.hint {
  font-size: 0.85rem;
  color: var(--p-text-muted-color);
  margin-top: 0.75rem;
  font-style: italic;
}

/* Group Dialog */
.form-group {
  margin-bottom: 1.5rem;
}

.flex-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.form-group label {
  display: block;
  font-weight: 600;
  color: var(--p-text-color);
  font-size: 0.95rem;
}

.permissions-selector {
  max-height: 450px;
  overflow-y: auto;
  border: 1px solid var(--p-content-border-color);
  border-radius: 12px;
  padding: 1.25rem;
  background: var(--p-content-hover-background);
}

.permission-group {
  margin-bottom: 2rem;
}

.permission-group:last-child {
  margin-bottom: 0;
}

.group-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0 0 1rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--p-content-border-color);
}

.permission-group h4 {
  font-weight: 800;
  color: var(--p-primary-color);
  margin: 0;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.permission-checkboxes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  padding-left: 0.5rem;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
  color: var(--p-text-color);
  cursor: pointer;
  transition: all 0.2s;
  padding: 0.5rem;
  border-radius: 6px;
}

.checkbox-item:hover {
  background: var(--p-content-background);
}

.perm-label {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  user-select: none;
}

/* Responsive */
@media (max-width: 768px) {
  .permission-management {
    padding: 1rem;
  }

  .header h1 {
    font-size: 2rem;
  }

  .permission-checkboxes {
    grid-template-columns: 1fr;
  }

  .info-row {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>
