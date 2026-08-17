// Role-based access control
export const ROLES = {
  HR: "hr",
  ADMIN: "admin",
  MAINTENANCE_STAFF: "maintenance_staff",
};

export const LEGAL_DOCS_KEY = "fa_legal_documents";
export const PERMITS_KEY = "fa_permits";
export const CASES_KEY = "fa_legal_cases";
export const COMPLIANCE_KEY = "fa_compliance_checklist";
export const ROLE_KEY = "fa_role";

export const TABLE_PAGE_SIZE = 8;

export const DOC_CATEGORIES = ["Permits", "Registrations", "Agreements", "Policies"];

export const PERMIT_STATUSES = ["Active", "Expired"];

export const CASE_STATUSES = ["In Mediation", "Under Review", "Hearing Scheduled", "Settlement Drafted"];

export const POLICIES = [];

// Static case timeline — the 
// for every case rather than reading case-specific progress.
export const CASE_TIMELINE = [
  { label: "Complaint Submitted", done: true },
  { label: "Investigation", done: true },
  { label: "Evidence Uploaded", done: true },
  { label: "Hearing Schedule", done: false },
  { label: "Resolution", done: false },
];
