import { defineStore } from "pinia";

export const useOrgStore = defineStore("org", {
  state: () => ({
    currentOrgId: localStorage.getItem("currentOrgId")
      ? Number(localStorage.getItem("currentOrgId"))
      : null,
    organizations: [],
    loading: false,
    error: null,
  }),
  actions: {
    /**
     * Align active org with Membership assignments from the API (login / permissions refresh).
     * @param {number[]|undefined|null} assignedOrganizationIds
     */
    syncCurrentOrgFromAssignments(assignedOrganizationIds) {
      const ids = Array.isArray(assignedOrganizationIds)
        ? [
            ...new Set(
              assignedOrganizationIds
                .map((id) => Number(id))
                .filter((n) => !Number.isNaN(n)),
            ),
          ]
        : [];

      if (ids.length === 1) {
        this.setCurrentOrgId(ids[0]);
        return;
      }
      if (ids.length > 1) {
        const cur =
          this.currentOrgId != null ? Number(this.currentOrgId) : null;
        if (cur != null && ids.includes(cur)) {
          this.setCurrentOrgId(cur);
          return;
        }
        this.setCurrentOrgId(ids[0]);
        return;
      }
      // No membership rows: drop stale org (e.g. previous user or invalid localStorage)
      this.setCurrentOrgId(null);
    },
    setCurrentOrgId(id) {
      this.currentOrgId = id;
      if (id) {
        localStorage.setItem("currentOrgId", id);
      } else {
        localStorage.removeItem("currentOrgId");
      }
    },
    async fetchOrganizations() {
      const apiClient = (await import("../axios")).default;
      this.loading = true;
      try {
        const response = await apiClient.get("/organizations/assigned/");
        this.organizations = Array.isArray(response.data)
          ? response.data
          : (response.data.results ?? []);
      } catch (e) {
        this.error = e;
      } finally {
        this.loading = false;
      }
    },
    async fetchOrganizationById(id) {
      const apiClient = (await import("../axios")).default;
      this.loading = true;
      try {
        const response = await apiClient.get(`/organizations/${id}/assigned/`);
        const org = response.data;
        // Add to organizations list if not already there
        if (!this.organizations.find((o) => o.id === org.id)) {
          this.organizations.push(org);
        }
        return org;
      } catch (e) {
        this.error = e;
        return null;
      } finally {
        this.loading = false;
      }
    },
    setOrganizations(orgs) {
      this.organizations = orgs;
    },
  },
});
