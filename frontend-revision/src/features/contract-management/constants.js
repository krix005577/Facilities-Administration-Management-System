// Role-based access control
export const ROLES = {
  HR: "hr",
  ADMIN: "admin",
  MAINTENANCE_STAFF: "maintenance_staff",
};

export const CONTRACTS_KEY = "fa_contracts";
export const TERMINATIONS_KEY = "fa_contract_terminations";
export const ROLE_KEY = "fa_role";

export const TABLE_PAGE_SIZE = 8;

export const CONTRACT_TYPES = ["Client", "Employee", "Supplier", "NDA"];

export const CONTRACT_STATUSES = ["Draft", "Pending Approval", "Active", "Expired", "Terminated"];

export const RENEWAL_OPTIONS = ["Manual Renewal", "Auto Renewal", "Non-Renewable"];

// Order defines the approval-progress timeline in the details modal.
export const CONTRACT_STAGES = ["Draft", "Pending Approval", "Active", "Expired", "Terminated"];
