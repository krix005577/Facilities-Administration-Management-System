// Role-based access control
export const ROLES = {
  ADMIN: "admin",
  HR: "hr",
  MAINTENANCE_STAFF: "maintenance_staff",
};

// Mirrors FACILITY_INFO in public/legacy-script.js. Kept as a separate
// source of truth for this module so it works as a real, standalone React
// component instead of reaching into the legacy script's globals.
export const FACILITY_INFO = [
  { name: "Conference Facility Hall Alpha", capacity: 15 },
  { name: "Main Strategy War-Room", capacity: 10 },
  { name: "Records Retention Vault", capacity: 4 },
  { name: "Server Infrastructure Array", capacity: "—" },
  { name: "Conference Facility Hall Beta", capacity: 20 },
  { name: "Executive Boardroom", capacity: 8 },
  { name: "Training Room 1", capacity: 25 },
  { name: "Training Room 2", capacity: 25 },
  { name: "Multi-Purpose Function Hall", capacity: 60 },
  { name: "HR Interview Room", capacity: 3 },
];

export const FACILITIES = FACILITY_INFO.map((f) => f.name);

export const RESERVATIONS_KEY = "fa_reservations";
export const MAINTENANCE_KEY = "fa_maintenance";
export const ROLE_KEY = "fa_role";

export const TABLE_PAGE_SIZE = 8;

export const SUBTABS = [
  { id: "res-list", label: "Facility List" },
  { id: "res-calendar", label: "Reservation Calendar" },
  { id: "res-new", label: "New Reservation", roles: ["hr"] },
  { id: "res-bookings", label: "Bookings" },
  { id: "res-availability", label: "Availability" },
  { id: "res-facilities", label: "Manage Facilities", roles: ["admin", "hr"] },
  { id: "res-maintenance", label: "Maintenance", roles: ["admin", "hr"] },
  { id: "res-joborders", label: "Job Orders", roles: ["admin", "hr", "maintenance_staff"] },
  { id: "res-history", label: "History" },
];

// ============================================================
// JOB ORDER WORKFLOW (Maintenance Module)
// ============================================================
// Admin creates + assigns Job Orders to a named Maintenance Staff member,
// who accepts (or transfers) it, works it through to completion, and
// submits a Maintenance Report. See MAINTENANCE_STAFF_ROLE_GUIDE.md for the
// full workflow this implements.
export const JOB_ORDERS_KEY = "fa_job_orders";
export const JOB_NOTIFICATIONS_KEY = "fa_job_notifications";

// There's no per-user login in this demo build — the whole app is a single
// browser session that switches between one Admin/HR/Maintenance Staff
// "seat" via ROLE_KEY. To let that one maintenance_staff seat act as any
// of several named staff members (needed for Accept/Transfer to mean
// anything), we track a separate "acting as" identity here, same pattern
// as ROLE_KEY.
export const STAFF_KEY = "fa_staff_name";

export const MAINTENANCE_STAFF_ROSTER = ["Juan Dela Cruz", "Pedro Santos", "Mark Reyes"];

export const JOB_PRIORITIES = ["High", "Medium", "Low"];

export const JOB_STATUSES = ["Pending", "Accepted", "In Progress", "Completed"];

// ============================================================
// MAINTENANCE SCHEDULE (Maintenance module)
// ============================================================
// A maintenance entry moves through these stages in order; each stage
// records the date it was reached (see useMaintenance.js).
export const MAINTENANCE_STATUSES = ["Under Review", "Scheduled", "In Progress", "Completed"];

export const MAINTENANCE_CAUSES = [
  "Equipment Malfunction",
  "Electrical Issue",
  "Plumbing Issue",
  "HVAC / Aircon Issue",
  "Structural Damage",
  "Pest Control",
  "Cleaning / Sanitation",
  "Safety Hazard",
  "Routine Inspection",
  "Other",
];

// ============================================================
// ENHANCED MAINTENANCE FEATURES
// ============================================================
export const MAINTENANCE_PRIORITIES = ["High", "Medium", "Low"];

export const MAINTENANCE_TYPES = ["Preventive", "Corrective", "Emergency"];

// Maintenance Priority levels for urgency tracking
export const PRIORITY_LEVELS = {
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};
