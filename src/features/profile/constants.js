// Role-based access control
export const ROLES = {
  HR: "hr",
  ADMIN: "admin",
  MAINTENANCE_STAFF: "maintenance_staff",
};

export const ROLE_KEY = "fa_role";

// See facility-reservation/constants.js STAFF_KEY for why this exists —
// there's no per-user login, so the maintenance_staff seat picks which
// named staff member it's acting as, and that identity is shown here.
export const STAFF_KEY = "fa_staff_name";
export const MAINTENANCE_STAFF_ROSTER = ["Juan Dela Cruz", "Pedro Santos", "Mark Reyes"];

// Matches the permissions enforced by the Job Orders workflow in
// features/facility-reservation. Kept here purely for display on the
// maintenance_staff Profile page.
export const MAINTENANCE_STAFF_PERMISSIONS = [
  { feature: "View Assigned Job Orders", allowed: true },
  { feature: "Receive Notification", allowed: true },
  { feature: "Accept Job Order", allowed: true },
  { feature: "Transfer Job Order", allowed: true },
  { feature: "View Job Order Details", allowed: true },
  { feature: "Start Maintenance", allowed: true },
  { feature: "Update Progress", allowed: true },
  { feature: "Upload Photos", allowed: true },
  { feature: "Submit Maintenance Report", allowed: true },
  { feature: "View Own Maintenance History", allowed: true },
  { feature: "Create Job Order", allowed: false },
  { feature: "Assign Initial Job Order", allowed: false },
  { feature: "Delete Job Order", allowed: false },
  { feature: "Manage Employees", allowed: false },
  { feature: "Manage Facilities", allowed: false },
];

// Mirrors the admin/hr branches inside legacy applyRole() (public/legacy-
// script.js) — the only two pieces of the profile card that actually
// change with role. "Assigned Operations Node" and "System Session State"
// are static text in the legacy markup (no id, never touched by
// applyRole()), so they're not part of this preset — they're hardcoded in
// ProfileModule.jsx same as the original.
export const PROFILE_PRESETS = {
  admin: {
    avatar: "AD",
    roleTitle: "F&A Operations Director",
    clearance: "Level-5 Master Control Authorization Access",
  },
  hr: {
    avatar: "HR",
    roleTitle: "Human Resources Coordinator",
    clearance: "Level-3 Facility & Personnel Review Access",
  },
  maintenance_staff: {
    avatar: "MS",
    roleTitle: "Facilities Maintenance Specialist",
    clearance: "Level-2 Maintenance Operations & Schedule Access",
  },
};
