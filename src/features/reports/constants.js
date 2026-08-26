// Role-based access control
export const ROLES = {
  HR: "hr",
  ADMIN: "admin",
  MAINTENANCE_STAFF: "maintenance_staff",
};

// Keys mirror the ones each source module already reads/writes to
//  (fa_visitors in visitor-management, fa_contracts in
// contract-management, etc). Reports never write to any of these — it only
// reads, so pulling in a duplicate constants module (same convention every
// other feature folder uses) keeps this module self-contained.
export const VISITORS_KEY = "fa_visitors";
export const CONTRACTS_KEY = "fa_contracts";
export const LEGAL_DOCS_KEY = "fa_legal_documents";
export const PERMITS_KEY = "fa_permits";
export const CASES_KEY = "fa_legal_cases";
export const DOCS_KEY = "fa_documents";
export const DOCS_HR_KEY = "fa_documents_hr";
export const RESERVATIONS_KEY = "fa_reservations";
export const MAINTENANCE_KEY = "fa_maintenance";

export const FACILITIES = [];

export const VISITOR_REPORT_OPTIONS = [
  { value: "daily", label: "Daily Visitors" },
  { value: "weekly", label: "Weekly Visitors" },
  { value: "monthly", label: "Monthly Visitors" },
  { value: "type", label: "Visitors by Type" },
  { value: "frequent", label: "Frequently Visiting Clients" },
  { value: "history", label: "Visitor History" },
  { value: "inside", label: "Visitors Currently Inside" },
  { value: "logs", label: "Visitor Logs" },
];

export const CONTRACT_REPORT_OPTIONS = [
  { value: "active", label: "Active Contracts" },
  { value: "expired", label: "Expired Contracts" },
  { value: "nearexpiry", label: "Contracts Near Expiration" },
  { value: "client", label: "Client Contracts" },
  { value: "employee", label: "Employee Contracts" },
  { value: "supplier", label: "Supplier Contracts" },
  { value: "renewal", label: "Renewal Report" },
];

export const LEGAL_REPORT_OPTIONS = [
  { value: "documents", label: "Legal Documents" },
  { value: "permits", label: "Permits & Licenses" },
  { value: "expiring", label: "Expiring Permits (30 Days)" },
  { value: "cases-open", label: "Open Legal Cases" },
  { value: "cases-closed", label: "Closed Legal Cases" },
  { value: "policies", label: "Policies" },
];

export const DOCUMENT_REPORT_OPTIONS = [
  { value: "all", label: "All Documents" },
  { value: "admin", label: "Admin Documents" },
  { value: "hr", label: "HR Documents" },
  { value: "recent", label: "Recently Added (30 Days)" },
  { value: "bycategory", label: "By Document Type" },
];

export const FACILITY_REPORT_OPTIONS = [
  { value: "today", label: "Today's Reservations" },
  { value: "upcoming", label: "Upcoming Reservations" },
  { value: "pending", label: "Pending Requests" },
  { value: "maintenance", label: "Maintenance Schedule" },
  { value: "utilization", label: "Facility Utilization" },
  { value: "history", label: "Full Reservation History" },
];
