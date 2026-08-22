// CONSOLE MODEL & SEED DATA CONTROLLER
const FIXED_ROLE = document.body.getAttribute("data-fixed-role") || null;
let currentRole = FIXED_ROLE || localStorage.getItem("fa_role") || "admin";

const SCHEMA_VERSION = "9";

const FACILITY_INFO = [
  { name: "Conference Facility Hall Alpha", capacity: 15 },
  { name: "Main Strategy War-Room", capacity: 10 },
  { name: "Records Retention Vault", capacity: 4 },
  { name: "Server Infrastructure Array", capacity: "—" },
  { name: "Conference Facility Hall Beta", capacity: 20 },
  { name: "Executive Boardroom", capacity: 8 },
  { name: "Training Room 1", capacity: 25 },
  { name: "Training Room 2", capacity: 25 },
  { name: "Multi-Purpose Function Hall", capacity: 60 },
  { name: "HR Interview Room", capacity: 3 }
];
const FACILITIES = FACILITY_INFO.map(f => f.name);

// Fake authentication has been removed. The backend will implement real authentication.

// ==============================================================
// GENERIC TABLE PAGINATION HELPER
// Keeps every data table to one page at a time instead of a long
// scrolling list. Each table tracks its own current page (keyed by
// its <tbody> id) and, on Prev/Next, re-invokes the same render
// function that last drew that table.
// ==============================================================
const TABLE_PAGE_SIZE = 8;
const tablePageState = {};   // tbodyId -> current page (1-based)
const tableRefreshFns = {};  // tbodyId -> zero-arg re-render callback

function getTablePageInfo(tbodyId, totalItems) {
  const totalPages = Math.max(1, Math.ceil(totalItems / TABLE_PAGE_SIZE));
  let page = tablePageState[tbodyId] || 1;
  if (page > totalPages) page = totalPages;
  if (page < 1) page = 1;
  tablePageState[tbodyId] = page;
  return { page, totalPages, start: (page - 1) * TABLE_PAGE_SIZE };
}

function renderTablePager(tbodyId, totalItems) {
  const pagerEl = document.getElementById(tbodyId + "-pager");
  if (!pagerEl) return;
  if (!totalItems) { pagerEl.innerHTML = ""; return; }
  const { page, totalPages } = getTablePageInfo(tbodyId, totalItems);
  pagerEl.innerHTML = `
    <button type="button" class="pager-btn" ${page <= 1 ? "disabled" : ""} onclick="goToTablePage('${tbodyId}', ${page - 1})">‹ Prev</button>
    <span class="pager-info">Page ${page} of ${totalPages} <span class="pager-count">(${totalItems} total)</span></span>
    <button type="button" class="pager-btn" ${page >= totalPages ? "disabled" : ""} onclick="goToTablePage('${tbodyId}', ${page + 1})">Next ›</button>
  `;
}

window.goToTablePage = function(tbodyId, page) {
  tablePageState[tbodyId] = page;
  if (typeof tableRefreshFns[tbodyId] === "function") {
    tableRefreshFns[tbodyId]();
  }
};

function faInit() {
  initStorage();
  bindSidebarEvents();
  bindAllSubtabs();
  bindContractForm();
  bindLegalPanels();
  bindLegalModals();
  bindComplianceForms();
  bindMaintenanceForm();
  bindContractModal();
  bindVisitorDetailModal();
  bindLoginScreen();
  bindNotificationsModal();
  bindHomeModuleTabs();

  const isAuthenticated = localStorage.getItem("fa_authenticated") === "true";
  const savedRole = localStorage.getItem("fa_role");

  // Single-page React build: index.html, indexadmin.html and indexhr.html
  // have been merged into one SPA, so a logged-in session applies its role
  // and shows the app shell in place instead of navigating to another page.
  if (isAuthenticated && savedRole) {
    applyRole(savedRole, true);
    renderAllViews();
    showApp();
  } else {
    showLogin();
  }
}
window.faInit = faInit;

// If this script is loaded the classic way (DOMContentLoaded not yet fired),
// run automatically. If it's injected later by React (after the markup has
// already been mounted), the React app calls window.faInit() itself.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", faInit);
} else if (!window.__FA_REACT_MOUNT__) {
  faInit();
}

function generateId(prefix) {
  return prefix + Date.now() + Math.floor(Math.random() * 1000);
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function relativeDateStr(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

function formatTimestamp(d) {
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDisplayDate(isoDate) {
  const d = new Date(isoDate);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDayName(isoDate) {
  if (!isoDate) return "—";
  const d = new Date(isoDate + "T00:00:00");
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

function formatDisplayTime(t) {
  if (!t) return "—";
  const parts = t.split(":");
  if (parts.length < 2) return t;
  const hour = parseInt(parts[0], 10);
  const minute = parts[1];
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = ((hour + 11) % 12) + 1;
  return `${hour12}:${minute} ${ampm}`;
}

// ============================================================
// LOGIN / AUTHENTICATION
// ============================================================

function bindLoginScreen() {
  const tabs = document.querySelectorAll(".login-role-tab");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById("loginError").style.display = "none";
    });
  });
    // kenji / backend developer changed old :
  // const loginForm = document.getElementById("loginForm");
  // if (loginForm) {
  //   loginForm.addEventListener("submit", (e) => {
  //     e.preventDefault();
  //     const activeTab = document.querySelector(".login-role-tab.active");
  //     const role = FIXED_ROLE || (activeTab ? activeTab.getAttribute("data-login-role") : "admin");
  //     const username = document.getElementById("loginUsername").value.trim();

  //     if (username) {
  //       // Backend will implement real authentication
  //       localStorage.setItem("fa_authenticated", "true");
  //       localStorage.setItem("fa_role", role);
  //       currentRole = role;
  //       document.getElementById("loginError").style.display = "none";
  //       loginForm.reset();

  //       applyRole(role, true);
  //       renderAllViews();
  //       showApp();
  //       switchPage("home");
  //       document.querySelectorAll(".menu-item").forEach(i => i.classList.remove("active"));
  //       const homeBtn = document.querySelector('.menu-item[data-target="home"]');
  //       if (homeBtn) homeBtn.classList.add("active");
  //     } else {
  //       document.getElementById("loginError").style.display = "block";
  //     }
  //   });
  // }
  
  // kenji / backend developer changed new :
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("loginUsername").value.trim();
      const password = document.getElementById("loginPassword").value;

      const loginError = document.getElementById("loginError");

      try {
        const response = await fetch("http://127.0.0.1:8000/api/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Login failed.");
        }

        localStorage.setItem("ismers_token", data.token);
        localStorage.setItem("ismers_user", JSON.stringify(data.user));

        localStorage.setItem("fa_authenticated", "true");
        localStorage.setItem("fa_role", data.user.role);

        currentRole = data.user.role;

        loginError.style.display = "none";

        loginForm.reset();

        applyRole(data.user.role, true);
        renderAllViews();
        showApp();
        switchPage("home");

        document
          .querySelectorAll(".menu-item")
          .forEach((i) => i.classList.remove("active"));

        const homeBtn = document.querySelector(
          '.menu-item[data-target="home"]'
        );

        if (homeBtn) {
          homeBtn.classList.add("active");
        }
      } catch (error) {
        console.error("Login failed:", error);

        loginError.textContent =
          error.message || "Incorrect email or password.";

        loginError.style.display = "block";
      }
    });
  }      
// until here kenji backend developer changed 

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("fa_authenticated");
      if (FIXED_ROLE) {
        // Role-locked dashboard page (indexadmin.html / indexhr.html) —
        // there is no login screen here, so go back to the shared entry page.
        window.location.href = "index.html";
      } else {
        showLogin();
      }
    });
  }
}

function showLogin() {
  document.getElementById("loginScreen").style.display = "flex";
  document.getElementById("appShell").style.display = "none";
}

function bindNotificationsModal() {
  const bell = document.getElementById("notificationsBell");
  const modal = document.getElementById("notificationsModal");
  if (bell && modal) {
    bell.addEventListener("click", () => {
      renderNotifications();
      modal.classList.add("show");
    });
  }
  const closeBtn = document.getElementById("notificationsModalClose");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => modal.classList.remove("show"));
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target.id === "notificationsModal") modal.classList.remove("show");
    });
  }
}

function renderNotifications() {
  const list = document.getElementById("notificationsList");
  if (!list) return;

  const res = JSON.parse(localStorage.getItem("fa_reservations")) || [];
  const permits = JSON.parse(localStorage.getItem("fa_permits")) || [];
  const visitors = JSON.parse(localStorage.getItem("fa_visitors")) || [];
  const jobNotifications = JSON.parse(localStorage.getItem("fa_job_notifications")) || [];

  const items = [];

  if (currentRole === "maintenance_staff") {
    // The Job Orders workflow (Facility Reservation > Job Orders) owns its
    // own in-tab notification panel with Accept/Transfer actions — this is
    // just a read-only echo so the top-nav bell isn't empty for this role.
    const staffName = localStorage.getItem("fa_staff_name") || "";
    const mine = jobNotifications.filter(n => n.recipient === staffName && !n.read);
    mine.forEach(n => items.push(n.message));
  } else if (currentRole === "admin") {
    const forAdmin = jobNotifications.filter(n => n.recipient === "admin" && !n.read);
    forAdmin.forEach(n => items.push(n.message));

    const pendingCount = res.filter(r => r.status === "Pending").length;
    if (pendingCount > 0) {
      items.push(`${pendingCount} facility reservation${pendingCount > 1 ? "s" : ""} awaiting approval.`);
    }
  } else {
    const pendingCount = res.filter(r => r.status === "Pending").length;
    if (pendingCount > 0) {
      items.push(`${pendingCount} facility reservation${pendingCount > 1 ? "s" : ""} awaiting approval.`);
    }
  }

  const today = new Date();
  permits.forEach(p => {
    const daysRemaining = Math.ceil((new Date(p.expires) - today) / (1000 * 60 * 60 * 24));
    if (daysRemaining <= 30 && daysRemaining >= 0) {
      items.push(`Permit "${p.permit}" expires in ${daysRemaining} day${daysRemaining !== 1 ? "s" : ""}.`);
    }
  });

  const insideCount = visitors.filter(v => v.status === "Inside").length;
  if (insideCount > 0) {
    items.push(`${insideCount} visitor${insideCount > 1 ? "s" : ""} currently checked in.`);
  }

  list.innerHTML = "";
  if (items.length === 0) {
    const li = document.createElement("li");
    li.className = "timeline-done";
    li.textContent = "No new administrative operational updates.";
    list.appendChild(li);
  } else {
    items.forEach(text => {
      const li = document.createElement("li");
      li.className = "timeline-pending";
      li.textContent = text;
      list.appendChild(li);
    });
  }
}

function showApp() {
  document.getElementById("loginScreen").style.display = "none";
  document.getElementById("appShell").style.display = "flex";
}

function initStorage() {
  if (localStorage.getItem("fa_schema_version") !== SCHEMA_VERSION) {
    localStorage.removeItem("fa_reservations");
    localStorage.removeItem("fa_visitors");
    localStorage.removeItem("fa_contracts");
    localStorage.removeItem("fa_maintenance");
    localStorage.removeItem("fa_contract_terminations");
    localStorage.removeItem("fa_documents");
    localStorage.removeItem("fa_documents_hr");
    localStorage.removeItem("fa_legal_documents");
    localStorage.removeItem("fa_permits");
    localStorage.removeItem("fa_legal_cases");
    localStorage.removeItem("fa_compliance_checklist");
    localStorage.removeItem("fa_legal_activity");
    localStorage.removeItem("fa_complaints");
    localStorage.removeItem("fa_monthly_trends");
    localStorage.setItem("fa_schema_version", SCHEMA_VERSION);
  }

  if (!localStorage.getItem("fa_reservations")) {
    const staticReservations = [
      { applicant: "Adrian", department: "Operations", facility: "Conference Facility Hall Alpha", date: "2026-07-20", time: "10:00", endTime: "11:30", participants: 8, purpose: "Operational Review", remarks: "", status: "Approved" },
      { applicant: "Kenji", department: "Compliance", facility: "Records Retention Vault", date: "2026-07-22", time: "14:00", endTime: "15:00", participants: 3, purpose: "Compliance Verification Audit", remarks: "", status: "Pending" },
      { applicant: "Maria Lopez", department: "Operations", facility: "Main Strategy War-Room", date: "2026-07-18", time: "09:00", endTime: "10:00", participants: 6, purpose: "Weekly Ops Sync", remarks: "", status: "Approved" },
      { applicant: "Carlos Mendoza", department: "IT Infrastructure", facility: "Server Infrastructure Array", date: "2026-07-24", time: "16:00", endTime: "18:00", participants: 2, purpose: "Server Maintenance Window", remarks: "Requires vendor escort", status: "Approved" },
      { applicant: "Bea Santos", department: "Human Resources", facility: "Conference Facility Hall Alpha", date: "2026-07-25", time: "13:00", endTime: "14:30", participants: 12, purpose: "Quarterly Town Hall", remarks: "", status: "Pending" },
      { applicant: "Ramon Cruz", department: "Finance", facility: "Main Strategy War-Room", date: "2026-07-19", time: "11:00", endTime: "12:00", participants: 4, purpose: "Budget Planning Session", remarks: "", status: "Approved" },
      { applicant: "Lourdes Tan", department: "Legal", facility: "Records Retention Vault", date: "2026-07-16", time: "15:00", endTime: "16:00", participants: 2, purpose: "Contract Archive Review", remarks: "", status: "Rejected" },
      { applicant: "Patricia Diaz", department: "Marketing", facility: "Conference Facility Hall Alpha", date: "2026-07-28", time: "10:00", endTime: "12:00", participants: 10, purpose: "Client Pitch Rehearsal", remarks: "", status: "Pending" },
      { applicant: "Noel Villanueva", department: "Operations", facility: "Main Strategy War-Room", date: "2026-07-30", time: "08:30", endTime: "09:30", participants: 5, purpose: "Vendor Onboarding Briefing", remarks: "", status: "Approved" },
      { applicant: "Grace Fernandez", department: "Human Resources", facility: "Conference Facility Hall Alpha", date: "2026-08-02", time: "14:00", endTime: "15:00", participants: 9, purpose: "New Hire Orientation", remarks: "", status: "Pending" }
    ];

    // Dynamically-dated entries (relative to today) so the Reservation Calendar
    // and Reservation History always show a full, realistic spread of upcoming
    // and past bookings no matter when the workspace is opened.
    const dynamicReservations = [
      { applicant: "Isabel Navarro", department: "Finance", facility: "Executive Boardroom", date: relativeDateStr(-14), time: "09:00", endTime: "10:00", participants: 5, purpose: "Q2 Financial Closing Review", remarks: "", status: "Approved" },
      { applicant: "Daniel Ramos", department: "Operations", facility: "Training Room 1", date: relativeDateStr(-11), time: "13:00", endTime: "15:00", participants: 18, purpose: "Facilities Safety Training", remarks: "", status: "Approved" },
      { applicant: "Katrina Bautista", department: "Human Resources", facility: "HR Interview Room", date: relativeDateStr(-8), time: "10:30", endTime: "11:30", participants: 2, purpose: "Candidate Panel Interview", remarks: "", status: "Rejected" },
      { applicant: "Miguel Torres", department: "Finance", facility: "Main Strategy War-Room", date: relativeDateStr(-6), time: "14:00", endTime: "15:00", participants: 4, purpose: "Audit Findings Walkthrough", remarks: "", status: "Approved" },
      { applicant: "Sofia Castillo", department: "Legal", facility: "Records Retention Vault", date: relativeDateStr(-3), time: "11:00", endTime: "12:00", participants: 3, purpose: "Contract Archival Session", remarks: "", status: "Approved" },
      { applicant: "Robert Kim", department: "IT Infrastructure", facility: "Server Infrastructure Array", date: relativeDateStr(-1), time: "09:00", endTime: "12:00", participants: 2, purpose: "Network Systems Audit", remarks: "", status: "Approved" },
      { applicant: "Ana Reyes", department: "HR Department", facility: "Conference Facility Hall Beta", date: relativeDateStr(1), time: "10:00", endTime: "11:00", participants: 15, purpose: "Applicant Orientation Session", remarks: "", status: "Approved" },
      { applicant: "Mark Villareal", department: "Operations", facility: "Multi-Purpose Function Hall", date: relativeDateStr(3), time: "08:00", endTime: "17:00", participants: 45, purpose: "Vendor Expo Day", remarks: "Full-day setup required", status: "Pending" },
      { applicant: "Bianca Santos", department: "Human Resources", facility: "Training Room 2", date: relativeDateStr(5), time: "09:00", endTime: "12:00", participants: 20, purpose: "New Hire Compliance Training", remarks: "", status: "Approved" },
      { applicant: "Juan Dela Cruz", department: "IT Infrastructure", facility: "Server Infrastructure Array", date: relativeDateStr(7), time: "18:00", endTime: "22:00", participants: 3, purpose: "System Upgrade Window", remarks: "After-hours access required", status: "Pending" },
      { applicant: "Carlo Mendoza", department: "Facilities", facility: "Executive Boardroom", date: relativeDateStr(9), time: "10:00", endTime: "11:00", participants: 6, purpose: "Facilities Budget Review", remarks: "", status: "Approved" },
      { applicant: "Grace Fernandez", department: "Human Resources", facility: "Conference Facility Hall Alpha", date: relativeDateStr(12), time: "13:00", endTime: "15:00", participants: 14, purpose: "Benefits Enrollment Briefing", remarks: "", status: "Pending" },
      { applicant: "Ramon Cruz", department: "Finance", facility: "Main Strategy War-Room", date: relativeDateStr(16), time: "09:30", endTime: "10:30", participants: 5, purpose: "Q3 Budget Forecast Meeting", remarks: "", status: "Approved" },
      { applicant: "Lourdes Tan", department: "Legal", facility: "Records Retention Vault", date: relativeDateStr(20), time: "14:00", endTime: "15:00", participants: 2, purpose: "Legal Document Retrieval", remarks: "", status: "Pending" }
    ];

    localStorage.setItem("fa_reservations", JSON.stringify(staticReservations.concat(dynamicReservations)));
  }

  if (!localStorage.getItem("fa_visitors")) {
    const staticVisitors = [
      {
        id: "vis1001", firstName: "John", lastName: "Doe", contact: "0917-000-1111", email: "john.doe@external.com",
        company: "External Systems Corp", type: "Client", purpose: "Client Meeting", employeeToVisit: "Maria Lopez",
        department: "Operations", date: "2026-07-15", time: "09:00", endTime: "10:00", idPresented: "Driver's License - N01-23-456789",
        photoData: "", checkedInAt: "2026-07-15 09:12", checkedOutAt: "", remarks: "", status: "Inside"
      },
      {
        id: "vis1002", firstName: "Jane", lastName: "Smith", contact: "0917-222-3333", email: "jane.smith@compliancefirm.com",
        company: "Regulatory Compliance Firm", type: "Government", purpose: "Regulatory Inspection", employeeToVisit: "Kenji Tan",
        department: "Compliance", date: "2026-07-14", time: "13:00", endTime: "15:30", idPresented: "Government ID - GOV-88213",
        photoData: "", checkedInAt: "2026-07-14 13:05", checkedOutAt: "2026-07-14 15:40", remarks: "", status: "Checked Out"
      },
      {
        id: "vis1003", firstName: "Ana", lastName: "Reyes", contact: "0917-444-5555", email: "",
        company: "ABC Company", type: "Applicant", purpose: "Interview", employeeToVisit: "HR Coordinator",
        department: "HR Department", date: "2026-07-20", time: "14:00", endTime: "15:00", idPresented: "",
        photoData: "", checkedInAt: "", checkedOutAt: "", remarks: "", status: "Expected"
      },
      {
        id: "vis1004", firstName: "Mark", lastName: "Villareal", contact: "0918-123-4567", email: "mark.v@supplyco.com",
        company: "SupplyCo Distributors", type: "Vendor", purpose: "Delivery Coordination", employeeToVisit: "Carlos Mendoza",
        department: "Operations", date: "2026-07-16", time: "08:00", endTime: "09:00", idPresented: "Company ID - SC-4471",
        photoData: "", checkedInAt: "2026-07-16 08:04", checkedOutAt: "2026-07-16 08:52", remarks: "", status: "Checked Out"
      },
      {
        id: "vis1005", firstName: "Sofia", lastName: "Castillo", contact: "0919-555-6789", email: "sofia.castillo@lawfirm.ph",
        company: "Castillo & Partners Law Office", type: "Legal", purpose: "Contract Signing", employeeToVisit: "Lourdes Tan",
        department: "Legal", date: "2026-07-21", time: "10:30", endTime: "11:30", idPresented: "Passport - P1234567",
        photoData: "", checkedInAt: "", checkedOutAt: "", remarks: "", status: "Expected"
      },
      {
        id: "vis1006", firstName: "Robert", lastName: "Kim", contact: "0920-888-9999", email: "robert.kim@techaudit.com",
        company: "TechAudit Solutions", type: "Auditor", purpose: "IT Systems Audit", employeeToVisit: "Carlos Mendoza",
        department: "IT Infrastructure", date: "2026-07-17", time: "09:00", endTime: "17:00", idPresented: "Government ID - GOV-55210",
        photoData: "", checkedInAt: "2026-07-17 09:03", checkedOutAt: "2026-07-17 17:10", remarks: "Full-day audit", status: "Checked Out"
      },
      {
        id: "vis1007", firstName: "Isabel", lastName: "Navarro", contact: "0921-333-2222", email: "isabel.navarro@gmail.com",
        company: "", type: "Applicant", purpose: "Job Interview - Finance Associate", employeeToVisit: "Ramon Cruz",
        department: "Finance", date: "2026-07-23", time: "11:00", endTime: "12:00", idPresented: "",
        photoData: "", checkedInAt: "", checkedOutAt: "", remarks: "", status: "Expected"
      },
      {
        id: "vis1008", firstName: "Daniel", lastName: "Ramos", contact: "0922-101-2020", email: "daniel.ramos@printhub.ph",
        company: "PrintHub Solutions", type: "Vendor", purpose: "Signage Installation", employeeToVisit: "Carlos Mendoza",
        department: "Operations", date: "2026-07-18", time: "10:00", endTime: "11:00", idPresented: "Company ID - PH-2210",
        photoData: "", checkedInAt: "2026-07-18 10:06", checkedOutAt: "2026-07-18 10:58", remarks: "", status: "Checked Out"
      },
      {
        id: "vis1009", firstName: "Katrina", lastName: "Bautista", contact: "0923-777-8888", email: "katrina.bautista@gmail.com",
        company: "", type: "Guest", purpose: "Facility Tour", employeeToVisit: "Grace Fernandez",
        department: "Human Resources", date: "2026-07-27", time: "13:30", endTime: "14:30", idPresented: "",
        photoData: "", checkedInAt: "", checkedOutAt: "", remarks: "", status: "Expected"
      },
      {
        id: "vis1010", firstName: "Miguel", lastName: "Torres", contact: "0924-456-7890", email: "miguel.torres@bankcorp.ph",
        company: "BankCorp Philippines", type: "Government", purpose: "Financial Compliance Review", employeeToVisit: "Ramon Cruz",
        department: "Finance", date: "2026-07-13", time: "09:30", endTime: "11:00", idPresented: "Government ID - GOV-77410",
        photoData: "", checkedInAt: "2026-07-13 09:35", checkedOutAt: "2026-07-13 10:55", remarks: "", status: "Checked Out"
      }
    ];

    // Dynamically-dated entries (relative to today) so the Check-In / Check-Out
    // workspace always has a realistic, active mix of visitors currently inside,
    // recently checked out, and expected — instead of a plain/empty search screen.
    const dynamicVisitors = [
      {
        id: "vis2001", firstName: "Leo", lastName: "Aquino", contact: "0925-101-3030", email: "leo.aquino@vendorlink.ph",
        company: "VendorLink Supplies", type: "Vendor", purpose: "Quarterly Supply Delivery", employeeToVisit: "Carlos Mendoza",
        department: "Operations", date: relativeDateStr(0), time: "08:30", endTime: "09:30", idPresented: "Company ID - VL-3391",
        photoData: "", checkedInAt: formatTimestamp(new Date()), checkedOutAt: "", remarks: "", status: "Inside"
      },
      {
        id: "vis2002", firstName: "Ella", lastName: "Domingo", contact: "0926-202-4040", email: "ella.domingo@lawgroup.ph",
        company: "Domingo & Associates", type: "Legal", purpose: "Contract Review Meeting", employeeToVisit: "Lourdes Tan",
        department: "Legal", date: relativeDateStr(0), time: "10:00", endTime: "11:30", idPresented: "Passport - P9981234",
        photoData: "", checkedInAt: formatTimestamp(new Date()), checkedOutAt: "", remarks: "", status: "Inside"
      },
      {
        id: "vis2003", firstName: "Victor", lastName: "Santiago", contact: "0927-303-5050", email: "victor.santiago@techaudit.com",
        company: "TechAudit Solutions", type: "Auditor", purpose: "Follow-up Systems Audit", employeeToVisit: "Carlos Mendoza",
        department: "IT Infrastructure", date: relativeDateStr(-1), time: "09:00", endTime: "16:00", idPresented: "Government ID - GOV-91820",
        photoData: "", checkedInAt: relativeDateStr(-1) + " 09:05", checkedOutAt: relativeDateStr(-1) + " 16:12", remarks: "", status: "Checked Out"
      },
      {
        id: "vis2004", firstName: "Nicole", lastName: "Pascual", contact: "0928-404-6060", email: "nicole.pascual@gmail.com",
        company: "ABC Company", type: "Applicant", purpose: "Second Interview - HR Assistant", employeeToVisit: "Grace Fernandez",
        department: "Human Resources", date: relativeDateStr(0), time: "15:00", endTime: "16:00", idPresented: "",
        photoData: "", checkedInAt: "", checkedOutAt: "", remarks: "", status: "Expected"
      },
      {
        id: "vis2005", firstName: "Paolo", lastName: "Garcia", contact: "0929-505-7070", email: "paolo.garcia@supplyco.com",
        company: "SupplyCo Distributors", type: "Vendor", purpose: "Facility Equipment Delivery", employeeToVisit: "Carlos Mendoza",
        department: "Operations", date: relativeDateStr(1), time: "08:00", endTime: "09:00", idPresented: "",
        photoData: "", checkedInAt: "", checkedOutAt: "", remarks: "", status: "Expected"
      },
      {
        id: "vis2006", firstName: "Hannah", lastName: "Cruz", contact: "0930-606-8080", email: "hannah.cruz@bankcorp.ph",
        company: "BankCorp Philippines", type: "Government", purpose: "Annual Compliance Audit", employeeToVisit: "Ramon Cruz",
        department: "Finance", date: relativeDateStr(-2), time: "09:00", endTime: "12:00", idPresented: "Government ID - GOV-64510",
        photoData: "", checkedInAt: relativeDateStr(-2) + " 09:04", checkedOutAt: relativeDateStr(-2) + " 12:10", remarks: "", status: "Checked Out"
      }
    ];

    localStorage.setItem("fa_visitors", JSON.stringify(staticVisitors.concat(dynamicVisitors)));
  }

  if (!localStorage.getItem("fa_documents")) {
    localStorage.setItem("fa_documents", JSON.stringify([
      { id: "d1", name: "q2_operational_allocations.pdf", date: "2026-07-01", category: "Operational Reports" },
      { id: "d2", name: "facility_risk_assessment_v4.docx", date: "2026-07-10", category: "Facility Records" },
      { id: "d3", name: "annual_budget_forecast_2026.xlsx", date: "2026-06-15", category: "Operational Reports" },
      { id: "d4", name: "vendor_contract_master_list.pdf", date: "2026-06-20", category: "Facility Records" },
      { id: "d5", name: "server_room_access_log_june.pdf", date: "2026-07-05", category: "Facility Records" },
      { id: "d6", name: "q1_operational_allocations.pdf", date: "2026-04-01", category: "Operational Reports" },
      { id: "d7", name: "office_expansion_proposal.docx", date: "2026-05-18", category: "Operational Reports" },
      { id: "d8", name: "facility_insurance_policy_2026.pdf", date: "2026-07-14", category: "Facility Records" },
      { id: "d9", name: "cctv_maintenance_report_q2.pdf", date: "2026-06-30", category: "Facility Records" },
      { id: "d10", name: "annual_procurement_summary_2025.xlsx", date: "2026-01-20", category: "Operational Reports" }
    ]));
  }
  if (!localStorage.getItem("fa_documents_hr")) {
    localStorage.setItem("fa_documents_hr", JSON.stringify([
      { id: "h1", name: "hr_facility_request_log.xlsx", date: "2026-07-05", category: "Recruitment Documents" },
      { id: "h2", name: "visitor_clearance_policy.pdf", date: "2026-07-08", category: "Compliance Documents" },
      { id: "h3", name: "employee_onboarding_checklist.pdf", date: "2026-06-25", category: "Recruitment Documents" },
      { id: "h4", name: "leave_request_summary_q2.xlsx", date: "2026-07-02", category: "Compliance Documents" },
      { id: "h5", name: "performance_review_schedule.docx", date: "2026-07-12", category: "Recruitment Documents" },
      { id: "h6", name: "employee_handbook_2026.pdf", date: "2026-06-01", category: "Compliance Documents" },
      { id: "h7", name: "job_offer_template.docx", date: "2026-07-15", category: "Recruitment Documents" },
      { id: "h8", name: "training_attendance_log_q2.xlsx", date: "2026-06-28", category: "Recruitment Documents" },
      { id: "h9", name: "disciplinary_action_policy.pdf", date: "2026-05-10", category: "Compliance Documents" },
      { id: "h10", name: "benefits_enrollment_form.pdf", date: "2026-07-18", category: "Compliance Documents" }
    ]));
  }

  if (!localStorage.getItem("fa_contracts")) {
    const staticContracts = [
      { id: "ct1", number: "CT-001", name: "Service Agreement", type: "Client", party: "ABC Corp", start: "2026-01-01", end: "2026-12-31", startTime: "09:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Active", description: "Standard service level agreement covering facility maintenance support.", attachments: ["ABC_Corp_Signed.pdf"], terminationRequested: false, terminationReason: "" },
      { id: "ct2", number: "CT-002", name: "Employment Contract", type: "Employee", party: "Juan Dela Cruz", start: "2026-05-01", end: "2027-05-01", startTime: "08:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Active", description: "Standard fixed-term employment agreement.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct3", number: "CT-003", name: "Supplier Contract", type: "Supplier", party: "Office Depot", start: "2025-06-01", end: "2026-06-01", startTime: "09:00", endTime: "17:00", renewalOption: "Auto Renewal", status: "Expired", description: "Office supplies procurement contract.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct4", number: "CT-004", name: "Facility Lease Agreement", type: "Supplier", party: "Metro Properties Inc.", start: "2024-08-01", end: "2029-08-01", startTime: "00:00", endTime: "23:59", renewalOption: "Manual Renewal", status: "Active", description: "Long-term lease agreement for the main office building.", attachments: ["Lease_Agreement_Signed.pdf"], terminationRequested: false, terminationReason: "" },
      { id: "ct5", number: "CT-005", name: "IT Maintenance Contract", type: "Supplier", party: "TechCare Solutions", start: "2026-03-01", end: "2026-09-01", startTime: "08:00", endTime: "18:00", renewalOption: "Auto Renewal", status: "Active", description: "Server and network infrastructure maintenance and support.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct6", number: "CT-006", name: "Employment Contract", type: "Employee", party: "Bea Santos", start: "2025-09-15", end: "2027-09-15", startTime: "08:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Active", description: "Standard fixed-term employment agreement.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct7", number: "CT-007", name: "Security Services Contract", type: "Supplier", party: "SafeGuard Security Agency", start: "2026-02-01", end: "2027-02-01", startTime: "00:00", endTime: "23:59", renewalOption: "Manual Renewal", status: "Active", description: "On-site security personnel and monitoring services.", attachments: ["SafeGuard_Contract.pdf"], terminationRequested: false, terminationReason: "" },
      { id: "ct8", number: "CT-008", name: "Catering Services Agreement", type: "Client", party: "Fiesta Catering Co.", start: "2025-11-01", end: "2026-05-01", startTime: "07:00", endTime: "20:00", renewalOption: "Manual Renewal", status: "Expired", description: "Catering services for company events and functions.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct9", number: "CT-009", name: "Consulting Agreement", type: "Client", party: "Insight Advisory Group", start: "2026-06-01", end: "2026-12-01", startTime: "09:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Draft", description: "Strategic consulting engagement for process improvement.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct10", number: "CT-010", name: "Employment Contract", type: "Employee", party: "Ramon Cruz", start: "2026-01-15", end: "2028-01-15", startTime: "08:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Active", description: "Standard fixed-term employment agreement.", attachments: [], terminationRequested: false, terminationReason: "" }
    ];

    // Dynamically-dated contracts (relative to today) so Contract List, Renewals,
    // and Reports always show a realistic mix of active, nearing-expiry, and
    // recently-drafted contracts no matter when the workspace is opened.
    const dynamicContracts = [
      { id: "ct11", number: "CT-011", name: "Janitorial Services Agreement", type: "Supplier", party: "CleanPro Facilities Inc.", start: relativeDateStr(-300), end: relativeDateStr(18), startTime: "06:00", endTime: "20:00", renewalOption: "Auto Renewal", status: "Active", description: "Daily janitorial and sanitation services for all office floors.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct12", number: "CT-012", name: "Employment Contract", type: "Employee", party: "Isabel Navarro", start: relativeDateStr(-200), end: relativeDateStr(29), startTime: "08:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Active", description: "Standard fixed-term employment agreement.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct13", number: "CT-013", name: "Cloud Hosting Services Agreement", type: "Supplier", party: "NimbusCloud Technologies", start: relativeDateStr(-150), end: relativeDateStr(42), startTime: "00:00", endTime: "23:59", renewalOption: "Auto Renewal", status: "Active", description: "Cloud infrastructure hosting and data backup services.", attachments: ["NimbusCloud_MSA.pdf"], terminationRequested: false, terminationReason: "" },
      { id: "ct14", number: "CT-014", name: "Marketing Retainer Agreement", type: "Client", party: "BrightPath Media Group", start: relativeDateStr(-90), end: relativeDateStr(55), startTime: "09:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Active", description: "Monthly retainer for brand and digital marketing services.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct15", number: "CT-015", name: "Executive Employment Contract", type: "Employee", party: "Daniel Ramos", start: relativeDateStr(-60), end: relativeDateStr(4), startTime: "08:00", endTime: "18:00", renewalOption: "Manual Renewal", status: "Active", description: "Senior operations executive employment agreement.", attachments: [], terminationRequested: true, terminationReason: "Employee has accepted an external offer and requested early release." },
      { id: "ct16", number: "CT-016", name: "Waste Management Services Contract", type: "Supplier", party: "GreenCycle Waste Solutions", start: relativeDateStr(-400), end: relativeDateStr(-20), startTime: "05:00", endTime: "09:00", renewalOption: "Manual Renewal", status: "Expired", description: "Scheduled waste collection and recycling services.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct17", number: "CT-017", name: "Software Licensing Agreement", type: "Supplier", party: "OfficeSuite Solutions", start: relativeDateStr(-10), end: relativeDateStr(355), startTime: "00:00", endTime: "23:59", renewalOption: "Auto Renewal", status: "Active", description: "Annual enterprise software licensing for productivity tools.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct18", number: "CT-018", name: "Client Services Agreement", type: "Client", party: "Horizon Retail Group", start: relativeDateStr(-5), end: relativeDateStr(180), startTime: "09:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Draft", description: "Proposed service agreement pending client signature.", attachments: [], terminationRequested: false, terminationReason: "" },
      { id: "ct19", number: "CT-019", name: "Vendor Supply Contract", type: "Supplier", party: "PrintHub Solutions", start: relativeDateStr(-250), end: relativeDateStr(-45), startTime: "08:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Terminated", description: "Office signage and print materials supply contract.", attachments: [], terminationRequested: false, terminationReason: "Terminated early due to repeated missed delivery deadlines." },
      { id: "ct20", number: "CT-020", name: "Employment Contract", type: "Employee", party: "Katrina Bautista", start: relativeDateStr(-30), end: relativeDateStr(730), startTime: "08:00", endTime: "17:00", renewalOption: "Manual Renewal", status: "Active", description: "Standard fixed-term employment agreement.", attachments: [], terminationRequested: false, terminationReason: "" }
    ];

    localStorage.setItem("fa_contracts", JSON.stringify(staticContracts.concat(dynamicContracts)));
  }

  if (!localStorage.getItem("fa_contract_terminations")) {
    localStorage.setItem("fa_contract_terminations", JSON.stringify([]));
  }

  if (!localStorage.getItem("fa_maintenance")) {
    localStorage.setItem("fa_maintenance", JSON.stringify([
      { id: "mt1", facility: "Server Infrastructure Array", date: "2026-07-25", status: "Scheduled" },
      { id: "mt2", facility: "Conference Facility Hall Alpha", date: "2026-07-19", status: "Completed" },
      { id: "mt3", facility: "Main Strategy War-Room", date: "2026-08-01", status: "Scheduled" },
      { id: "mt4", facility: "Records Retention Vault", date: "2026-07-12", status: "Completed" },
      { id: "mt5", facility: "Conference Facility Hall Beta", date: "2026-07-29", status: "Scheduled" },
      { id: "mt6", facility: "Executive Boardroom", date: "2026-07-08", status: "Completed" },
      { id: "mt7", facility: "Training Room 1", date: "2026-08-05", status: "Scheduled" },
      { id: "mt8", facility: "Training Room 2", date: "2026-06-22", status: "Completed" },
      { id: "mt9", facility: "Multi-Purpose Function Hall", date: "2026-08-10", status: "Scheduled" },
      { id: "mt10", facility: "HR Interview Room", date: "2026-07-03", status: "Completed" }
    ]));
  }

  if (!localStorage.getItem("fa_legal_documents")) {
    localStorage.setItem("fa_legal_documents", JSON.stringify([
      { name: "Business Permit", category: "Permits", status: "Active", number: "BP-2026-0451", issue: "2025-08-20", expiry: "2026-08-20", uploader: "Admin Workspace" },
      { name: "DOLE Registration", category: "Registrations", status: "Active", number: "DOLE-2025-1187", issue: "2025-01-10", expiry: "2027-01-10", uploader: "Admin Workspace" },
      { name: "BIR Certificate", category: "Registrations", status: "Active", number: "BIR-2025-7742", issue: "2025-09-15", expiry: "2026-09-15", uploader: "Admin Workspace" },
      { name: "Mayor's Permit", category: "Permits", status: "Active", number: "MP-2026-0092", issue: "2025-09-05", expiry: "2026-09-05", uploader: "Admin Workspace" },
      { name: "Client Legal Agreement", category: "Agreements", status: "Active", number: "CLA-2026-0033", issue: "2026-02-01", expiry: "2027-02-01", uploader: "Admin Workspace" },
      { name: "Privacy Policy", category: "Policies", status: "Active", number: "POL-2024-0001", issue: "2024-05-01", expiry: "—", uploader: "Admin Workspace" },
      { name: "Terms & Conditions", category: "Policies", status: "Active", number: "POL-2024-0002", issue: "2024-05-01", expiry: "—", uploader: "Admin Workspace" },
      { name: "SSS Employer Registration", category: "Registrations", status: "Active", number: "SSS-2025-3390", issue: "2025-03-01", expiry: "2027-03-01", uploader: "Admin Workspace" },
      { name: "PhilHealth Registration", category: "Registrations", status: "Active", number: "PH-2025-6621", issue: "2025-03-01", expiry: "2027-03-01", uploader: "Admin Workspace" },
      { name: "Fire Safety Inspection Certificate", category: "Permits", status: "Active", number: "FSIC-2026-0087", issue: "2026-01-15", expiry: "2027-01-15", uploader: "Admin Workspace" },
      { name: "Vendor Non-Disclosure Agreement", category: "Agreements", status: "Active", number: "NDA-2026-0119", issue: "2026-03-10", expiry: "2028-03-10", uploader: "Admin Workspace" },
      { name: "Employee Code of Conduct", category: "Policies", status: "Active", number: "POL-2024-0003", issue: "2024-06-01", expiry: "—", uploader: "Admin Workspace" }
    ]));
  }
  if (!localStorage.getItem("fa_permits")) {
    localStorage.setItem("fa_permits", JSON.stringify([
      { permit: "Business Permit", status: "Active", expires: "2026-08-20" },
      { permit: "Mayor's Permit", status: "Active", expires: "2026-09-05" },
      { permit: "BIR Registration", status: "Active", expires: "2026-09-15" },
      { permit: "DOLE Certificate", status: "Active", expires: "2027-01-10" },
      { permit: "POEA Accreditation", status: "Active", expires: "2026-11-01" },
      { permit: "Fire Safety Inspection Certificate", status: "Active", expires: "2027-01-15" },
      { permit: "SSS Employer Registration", status: "Active", expires: "2027-03-01" },
      { permit: "PhilHealth Registration", status: "Active", expires: "2027-03-01" },
      { permit: "Pag-IBIG Employer Registration", status: "Active", expires: "2027-04-01" },
      { permit: "Environmental Compliance Certificate", status: "Active", expires: "2026-10-12" }
    ]));
  }
  if (!localStorage.getItem("fa_legal_cases")) {
    localStorage.setItem("fa_legal_cases", JSON.stringify([
      { caseNumber: "LGL-FAC-2026-0012", employee: "Atty. R. Cruz", client: "Branch Office B (HQ)", issue: "Lease Agreement Breach", status: "In Mediation", lawyer: "Atty. R. Cruz", hearing: "2026-07-31" },
      { caseNumber: "LGL-FAC-2026-0010", employee: "Atty. M. Santos", client: "Warehouse Facility #3", issue: "Property Damage Claim", status: "Under Review", lawyer: "Atty. M. Santos", hearing: "2026-08-12" },
      { caseNumber: "LGL-FAC-2026-0008", employee: "Admin Legal Team", client: "Main Operational Center", issue: "City Safety Permit Notice", status: "Hearing Scheduled", lawyer: "Admin Legal Team", hearing: "2026-07-28" },
      { caseNumber: "LGL-FAC-2026-0004", employee: "Atty. R. Cruz", client: "CleanPro Services Inc.", issue: "Vendor Service Contract Dispute", status: "Settlement Drafted", lawyer: "Atty. R. Cruz", hearing: "2026-08-05" },
      { caseNumber: "LGL-FAC-2026-0005", employee: "B. Santos", client: "SupplyCo Distributors", issue: "Vendor Non-Delivery Claim", status: "In Mediation", lawyer: "Atty. Santos", hearing: "2026-08-20" },
      { caseNumber: "LGL-FAC-2026-0006", employee: "C. Mendoza", client: "N/A", issue: "Workplace Safety Grievance", status: "Under Review", lawyer: "Atty. Reyes", hearing: "2026-08-15" },
      { caseNumber: "LGL-FAC-2026-0007", employee: "N/A", client: "Fiesta Catering Co.", issue: "Contract Termination Dispute", status: "Hearing Scheduled", lawyer: "Atty. Santos", hearing: "2026-08-25" },
      { caseNumber: "LGL-FAC-2026-0009", employee: "N/A", client: "TechCare Solutions", issue: "Service Level Breach Claim", status: "Settlement Drafted", lawyer: "Atty. Reyes", hearing: "2026-09-01" }
    ]));
  }
  if (!localStorage.getItem("fa_compliance_checklist")) {
    const complianceItems = ["Data Privacy Act", "Labor Code", "BIR Compliance", "SSS", "PhilHealth", "Pag-IBIG", "DOLE Requirements"];
    localStorage.setItem("fa_compliance_checklist", JSON.stringify([
      { name: "Maria Reyes", department: "Operations", checklist: complianceItems.map(item => ({ item, done: true })) },
      { name: "Juan Dela Cruz", department: "Finance", checklist: complianceItems.map((item, i) => ({ item, done: i < 5 })) },
      { name: "Bianca Santos", department: "Human Resources", checklist: complianceItems.map(item => ({ item, done: true })) },
      { name: "Carlo Mendoza", department: "Facilities", checklist: complianceItems.map((item, i) => ({ item, done: i < 3 })) },
      { name: "Ramon Cruz", department: "Finance", checklist: complianceItems.map(item => ({ item, done: true })) },
      { name: "Lourdes Tan", department: "Legal", checklist: complianceItems.map((item, i) => ({ item, done: i < 6 })) },
      { name: "Patricia Diaz", department: "Marketing", checklist: complianceItems.map((item, i) => ({ item, done: i < 2 })) },
      { name: "Noel Villanueva", department: "Operations", checklist: complianceItems.map(item => ({ item, done: true })) },
      { name: "Grace Fernandez", department: "Human Resources", checklist: complianceItems.map((item, i) => ({ item, done: i < 4 })) },
      { name: "Kenji Tan", department: "Compliance", checklist: complianceItems.map(item => ({ item, done: true })) }
    ]));
  }
  if (!localStorage.getItem("fa_legal_activity")) {
    localStorage.setItem("fa_legal_activity", JSON.stringify([
      "Business Permit Updated",
      "POEA Accreditation Uploaded",
      "Labor Complaint Closed",
      "New Client Agreement Added",
      "Fire Safety Inspection Certificate Renewed",
      "Vendor Non-Disclosure Agreement Signed",
      "Contract Dispute Case Closed",
      "Environmental Compliance Certificate Filed",
      "Pag-IBIG Employer Registration Renewed",
      "Workplace Safety Grievance Filed"
    ]));
  }
  if (!localStorage.getItem("fa_monthly_trends")) {
    localStorage.setItem("fa_monthly_trends", JSON.stringify([
      { month: "Oct", reservations: 14, visitors: 22 },
      { month: "Nov", reservations: 18, visitors: 27 },
      { month: "Dec", reservations: 9,  visitors: 15 },
      { month: "Jan", reservations: 21, visitors: 31 },
      { month: "Feb", reservations: 24, visitors: 29 },
      { month: "Mar", reservations: 19, visitors: 34 },
      { month: "Apr", reservations: 27, visitors: 38 },
      { month: "May", reservations: 23, visitors: 33 },
      { month: "Jun", reservations: 30, visitors: 41 },
      { month: "Jul", reservations: 26, visitors: 36 }
    ]));
  }

  if (!localStorage.getItem("fa_complaints")) {
    localStorage.setItem("fa_complaints", JSON.stringify([
      { name: "Anonymous Employee", subject: "Delayed leave processing", date: "2026-07-09", status: "Open" },
      { name: "Anonymous Employee", subject: "Air conditioning not working in Hall Alpha", date: "2026-07-11", status: "Resolved" },
      { name: "Grace Fernandez", subject: "Request for additional parking allocation", date: "2026-07-14", status: "Open" },
      { name: "Anonymous Employee", subject: "Visitor sign-in kiosk frequently offline", date: "2026-07-17", status: "In Progress" },
      { name: "Carlos Mendoza", subject: "Server room temperature fluctuations", date: "2026-07-18", status: "Open" },
      { name: "Anonymous Employee", subject: "Insufficient lighting in parking area", date: "2026-07-05", status: "Resolved" },
      { name: "Bea Santos", subject: "Slow response time for facility requests", date: "2026-07-13", status: "In Progress" },
      { name: "Anonymous Employee", subject: "Noise complaint - Training Room 1", date: "2026-07-08", status: "Resolved" },
      { name: "Ramon Cruz", subject: "Broken projector in Executive Boardroom", date: "2026-07-16", status: "Open" },
      { name: "Anonymous Employee", subject: "Restroom supplies frequently out of stock", date: "2026-07-06", status: "Resolved" }
    ]));
  }
}

// ROLE MANAGEMENT
function applyRole(role, isInit) {
  currentRole = role;
  localStorage.setItem("fa_role", role);

  document.querySelectorAll("[data-role]").forEach(el => {
    const roles = (el.getAttribute("data-role") || "").split(" ");
    el.style.display = roles.includes(role) ? "" : "none";
  });

  // Admin is monitoring-only for Facility Reservation and Visitor
  // Management: New Reservation / Visitor Registration are HR-only.
  // If either form happens to be the active subtab (e.g. left over
  // from an HR session before a role switch), snap back to the
  // view-only list for that module.
  if (role === "admin") {
    const resNew = document.getElementById("res-new");
    if (resNew && resNew.classList.contains("active-subtab")) {
      const section = document.getElementById("page-reservation");
      if (section) {
        section.querySelectorAll(".subtab-view").forEach(v => v.classList.remove("active-subtab"));
        const fallback = document.getElementById("res-list");
        if (fallback) fallback.classList.add("active-subtab");
      }
    }
    const visReg = document.getElementById("vis-registration");
    if (visReg && visReg.classList.contains("active-subtab")) {
      const section = document.getElementById("page-visitor");
      if (section) {
        section.querySelectorAll(".subtab-view").forEach(v => v.classList.remove("active-subtab"));
        const fallback = document.getElementById("vis-list");
        if (fallback) fallback.classList.add("active-subtab");
      }
    }
  }

  // Keep the Home module tabs in sync with the active role: jump to the
  // first tab this role can see (in case the previously active tab
  // belongs only to the other role and just got hidden above).
  const homeTabs = document.querySelectorAll(".module-tab");
  if (homeTabs.length) {
    const visibleTabs = Array.from(homeTabs).filter(t => (t.getAttribute("data-role") || "").split(" ").includes(role));
    if (visibleTabs.length && !visibleTabs.some(t => t.classList.contains("active"))) {
      homeTabs.forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".module-panel").forEach(p => p.classList.remove("active"));
      visibleTabs[0].classList.add("active");
      const key = visibleTabs[0].getAttribute("data-module");
      const panel = document.querySelector(`.module-panel[data-module-panel="${key}"]`);
      if (panel) panel.classList.add("active");
    }
  }

  if (role === "admin") {
    setText("navAvatar", "AD");
    setText("navUserName", "Admin Workspace");
    setText("profileAvatar", "AD");
    setText("profileRoleTitle", "F&A Operations Director");
    setText("profileClearance", "Level-5 Master Control Authorization Access");
    setText("home-title", "Dashboard Overview");
    setText("home-subtitle", "Real-time ecosystem activity indexes.");
  } else if (role === "hr") {
    setText("navAvatar", "HR");
    setText("navUserName", "HR Workspace");
    setText("profileAvatar", "HR");
    setText("profileRoleTitle", "Human Resources Coordinator");
    setText("profileClearance", "Level-3 Facility & Personnel Review Access");
    setText("home-title", "HR Dashboard Overview");
    setText("home-subtitle", "Facility, visitor, and approvals activity relevant to HR.");
  } else if (role === "maintenance_staff") {
    setText("navAvatar", "MS");
    setText("navUserName", "Maintenance Workspace");
    setText("profileAvatar", "MS");
    setText("profileRoleTitle", "Facilities Maintenance Specialist");
    setText("profileClearance", "Level-2 Maintenance Operations & Schedule Access");
    setText("home-title", "Maintenance Dashboard Overview");
    setText("home-subtitle", "Facility maintenance schedules and operations activity.");
  }

  if (!isInit) {
    switchPage("home");
    document.querySelectorAll(".menu-item").forEach(i => i.classList.remove("active"));
    const homeBtn = document.querySelector('.menu-item[data-target="home"]');
    if (homeBtn) homeBtn.classList.add("active");
  }
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// ROUTING ARCHITECTURE
function bindSidebarEvents() {
  const menuItems = document.querySelectorAll(".menu-item:not(#logoutBtn)");
  const submenuItems = document.querySelectorAll(".submenu-item");

  function clearActiveStates() {
    menuItems.forEach(i => i.classList.remove("active"));
    submenuItems.forEach(i => i.classList.remove("active"));
  }

  menuItems.forEach(item => {
    item.addEventListener("click", () => {
      clearActiveStates();
      item.classList.add("active");

      const target = item.getAttribute("data-target");
      switchPage(target);

      if (item.classList.contains("dropdown-toggle")) {
        const dropdown = item.closest(".menu-dropdown");
        const wasOpen = dropdown.classList.contains("open");
        document.querySelectorAll(".menu-dropdown.open").forEach(d => d.classList.remove("open"));
        if (!wasOpen) dropdown.classList.add("open");
      } else {
        document.querySelectorAll(".menu-dropdown.open").forEach(d => d.classList.remove("open"));
      }

      if(window.innerWidth <= 768) {
        document.getElementById("sidebar").classList.remove("mobile-open");
      }
    });
  });

  submenuItems.forEach(item => {
    item.addEventListener("click", (e) => {
      e.stopPropagation();
      clearActiveStates();
      item.classList.add("active");

      const dropdown = item.closest(".menu-dropdown");
      if (dropdown) {
        document.querySelectorAll(".menu-dropdown.open").forEach(d => {
          if (d !== dropdown) d.classList.remove("open");
        });
        dropdown.classList.add("open");
        const toggle = dropdown.querySelector(".dropdown-toggle");
        if (toggle) toggle.classList.add("active");
      }

      const target = item.getAttribute("data-target");
      switchPage(target);

      const subtabId = item.getAttribute("data-subtab");
      if (subtabId) {
        const section = document.getElementById(`page-${target}`);
        if (section) {
          section.querySelectorAll(".subtab-btn").forEach(b => b.classList.remove("active"));
          section.querySelectorAll(".subtab-view").forEach(v => v.classList.remove("active-subtab"));
          const subtabBtn = section.querySelector(`.subtab-btn[data-subtab="${subtabId}"]`);
          if (subtabBtn) subtabBtn.classList.add("active");
          const subtabView = document.getElementById(subtabId);
          if (subtabView) subtabView.classList.add("active-subtab");
        }
      }

      if (window.innerWidth <= 768) {
        document.getElementById("sidebar").classList.remove("mobile-open");
      }
    });
  });

  const toggleBtn = document.getElementById("sidebarToggle");
  const sidebar = document.getElementById("sidebar");
  toggleBtn.addEventListener("click", () => {
    if (window.innerWidth <= 768) {
      sidebar.classList.toggle("mobile-open");
    } else {
      sidebar.classList.toggle("collapsed");
    }
  });

  // ATTACH CRUD SUBMIT CAPTURES
  document.getElementById("resForm")?.addEventListener("submit", handleResSubmit);
  document.getElementById("visitorForm")?.addEventListener("submit", handleVisitorSubmit);
  document.getElementById("docForm").addEventListener("submit", handleDocSubmit);
  document.getElementById("docFormHr").addEventListener("submit", handleDocSubmitHr);
  document.getElementById("docSearch").addEventListener("input", renderDocumentsGrid);
  document.getElementById("docCategoryFilter").addEventListener("change", renderDocumentsGrid);
  document.getElementById("docSearchHr").addEventListener("input", renderDocumentsGridHr);
  document.getElementById("docCategoryFilterHr").addEventListener("change", renderDocumentsGridHr);

  // FACILITY LIST SEARCH/FILTER
  document.getElementById("facilityListSearch").addEventListener("input", renderFacilityList);
  document.getElementById("facilityAvailabilityFilter").addEventListener("change", renderFacilityList);

  // RESERVATION CALENDAR STATUS FILTER
  document.getElementById("resCalendarStatusFilter").addEventListener("change", () => {
    const res = JSON.parse(localStorage.getItem("fa_reservations")) || [];
    renderReservationCalendar(res);
  });

  // VISITOR LIST SEARCH/FILTER
  document.getElementById("visitorListSearch").addEventListener("input", renderVisitorsTable);
  document.getElementById("visitorTypeFilter").addEventListener("change", renderVisitorsTable);
  document.getElementById("visitorStatusFilter").addEventListener("change", renderVisitorsTable);

  // COMPLIANCE CHECKLIST EMPLOYEE SEARCH / FILTER
  document.getElementById("complianceEmployeeSearch").addEventListener("input", () => renderComplianceChecklist("compliance-checklist", "complianceEmployeeSearch", "uploadProofBtn", "complianceStatusFilter"));
  document.getElementById("complianceStatusFilter")?.addEventListener("change", () => renderComplianceChecklist("compliance-checklist", "complianceEmployeeSearch", "uploadProofBtn", "complianceStatusFilter"));
  document.getElementById("recordsComplianceEmployeeSearch").addEventListener("input", () => renderComplianceChecklist("records-compliance-checklist", "recordsComplianceEmployeeSearch", "uploadProofBtnRecords"));

  // CONTRACT LIST SEARCH/FILTER
  document.getElementById("contractSearch").addEventListener("input", renderContractsTable);
  document.getElementById("contractTypeFilter").addEventListener("change", renderContractsTable);
  document.getElementById("contractStatusFilter").addEventListener("change", renderContractsTable);

  // RESERVATION BOOKINGS / HISTORY / MAINTENANCE SEARCH/FILTER
  document.getElementById("resBookingsSearch").addEventListener("input", () => tableRefreshFns["tbl-reservations"] && tableRefreshFns["tbl-reservations"]());
  document.getElementById("resBookingsStatusFilter").addEventListener("change", () => tableRefreshFns["tbl-reservations"] && tableRefreshFns["tbl-reservations"]());
  document.getElementById("resHistorySearch").addEventListener("input", () => tableRefreshFns["tbl-res-history"] && tableRefreshFns["tbl-res-history"]());
  document.getElementById("maintenanceSearch").addEventListener("input", () => tableRefreshFns["tbl-maintenance"] && tableRefreshFns["tbl-maintenance"]());
  document.getElementById("maintenanceStatusFilter").addEventListener("change", () => tableRefreshFns["tbl-maintenance"] && tableRefreshFns["tbl-maintenance"]());

  // PERMITS / LEGAL CASES SEARCH/FILTER
  document.getElementById("permitsSearch").addEventListener("input", renderPermits);
  document.getElementById("permitsStatusFilter").addEventListener("change", renderPermits);
  document.getElementById("legalCasesSearch").addEventListener("input", renderLegalCases);
  document.getElementById("legalCasesStatusFilter").addEventListener("change", renderLegalCases);

  // CONTRACT RENEWALS SEARCH
  document.getElementById("contractRenewalsSearch").addEventListener("input", () => tableRefreshFns["tbl-contract-renewals"] && tableRefreshFns["tbl-contract-renewals"]());

  // RECORDS ON FILE / COMPLAINTS SEARCH/FILTER
  document.getElementById("complianceFilesSearch").addEventListener("input", () => tableRefreshFns["tbl-compliance-files"] && tableRefreshFns["tbl-compliance-files"]());
  document.getElementById("complaintsSearch").addEventListener("input", renderComplaints);
  document.getElementById("complaintsStatusFilter").addEventListener("change", renderComplaints);

}

// ============================================================
// HOME DASHBOARD — MODULE SNAPSHOT TABS
// Keeps the Home view to a single screen: only the KPI/chart/list
// snapshot for the selected module is shown at a time, instead of
// every module's snapshot being stacked one after another.
// ============================================================
function bindHomeModuleTabs() {
  const tabs = document.querySelectorAll(".module-tab");
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-module");

      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      document.querySelectorAll(".module-panel").forEach(panel => {
        panel.classList.toggle("active", panel.getAttribute("data-module-panel") === key);
      });
    });
  });
}

function switchPage(pageId) {
  document.querySelectorAll(".page-view").forEach(view => {
    view.classList.remove("active-view");
  });
  const targetPage = document.getElementById(`page-${pageId}`);
  if (targetPage) {
    targetPage.classList.add("active-view");
  }

  document.querySelectorAll(".menu-item").forEach(item => {
    if(item.getAttribute("data-target") === pageId) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  renderAllViews();
}

// GENERIC SUB-TAB NAVIGATION (used by Facility Reservation, Visitor Management, Contract Management, Legal Management)
function bindAllSubtabs() {
  document.querySelectorAll(".subtab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const section = btn.closest(".page-view");
      if (!section) return;
      section.querySelectorAll(".subtab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      section.querySelectorAll(".subtab-view").forEach(v => v.classList.remove("active-subtab"));
      const target = document.getElementById(btn.getAttribute("data-subtab"));
      if (target) target.classList.add("active-subtab");
    });
  });
}

// RENDERING PIPELINES
function renderAllViews() {
  const res = JSON.parse(localStorage.getItem("fa_reservations")) || [];
  const visitors = JSON.parse(localStorage.getItem("fa_visitors")) || [];
  const docs = JSON.parse(localStorage.getItem("fa_documents")) || [];
  const docsHr = JSON.parse(localStorage.getItem("fa_documents_hr")) || [];
  const contracts = JSON.parse(localStorage.getItem("fa_contracts")) || [];
  const maintenance = JSON.parse(localStorage.getItem("fa_maintenance")) || [];

  // Dashboard Home Screen Stats — intentionally empty/zeroed.
  // Underlying module data is NOT modified.
  setText("stat-total-res", 0);
  setText("stat-pending-res", 0);
  setText("stat-approved-res", 0);
  setText("stat-visitors", 0);
  setText("stat-docs", 0);
  setText("stat-contracts", 0);

  // HR Dashboard Home Screen Stats — intentionally empty/zeroed.
  setText("stat-hr-pending", 0);
  setText("stat-hr-approved", 0);
  setText("stat-hr-available", 0);
  setText("stat-hr-visitors", 0);
  setText("stat-hr-docs", 0);

  // Dashboard Overview — line graph & histogram
  renderDashboardOverviewCharts();

  // Facility Reservation module
  renderReservationDashboard(res);
  renderFacilityList(res, maintenance);
  renderReservationCalendar(res);
  renderReservationsTable(res);
  renderFacilityAvailability(res, maintenance);
  renderMaintenanceTable(maintenance);
  renderReservationHistory(res);

  // Visitor Management module
  renderVisitorDashboard(visitors);
  renderVisitorsTable();

  // Documents
  renderDocumentsGrid();
  renderDocumentsGridHr();
  renderDocumentDashboard(docs);
  renderDocumentDashboardHr(docsHr);

  // Contract Management module
  renderContractDashboard(contracts);
  renderContractsTable();
  renderContractRenewals(contracts);

  // Legal / Compliance
  renderLegalDocuments();
  renderPermits();
  renderLegalCases();
  renderPolicies();
  renderComplianceChecklist("compliance-checklist", "complianceEmployeeSearch", "uploadProofBtn", "complianceStatusFilter");
  renderComplianceChecklist("records-compliance-checklist", "recordsComplianceEmployeeSearch", "uploadProofBtnRecords");
  renderLegalActivity();
  renderLegalExpirations();
  renderComplianceFiles(docs, docsHr);
  renderComplaints();
  renderComplianceOverviewHome();
}

// ============================================================
// FACILITY RESERVATION MODULE
// ============================================================

function facilityStatusFor(facility, reservations, maintenance) {
  const today = todayStr();
  const activeMaintenance = (maintenance || []).find(m => m.facility === facility && m.status !== "Completed" && m.date >= today);
  if (activeMaintenance) {
    return { status: "Maintenance", detail: activeMaintenance };
  }
  const upcoming = reservations
    .filter(r => r.facility === facility && r.status === "Approved" && r.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  if (upcoming) {
    return { status: "Occupied", detail: upcoming };
  }
  return { status: "Available", detail: null };
}

function occupiedFacilityCount(reservations, maintenance) {
  let count = 0;
  FACILITIES.forEach(facility => {
    const result = facilityStatusFor(facility, reservations, maintenance || []);
    if (result.status !== "Available") count++;
  });
  return count;
}

function renderReservationDashboard(reservations) {
// Dashboard Facility Reservation snapshot is intentionally empty/zeroed.
  setText("res-stat-available", 0);
  setText("res-stat-today", 0);
  setText("res-stat-pending", 0);
  setText("res-stat-occupied", 0);
  ["donut-reservations", "bar-reservations"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
  ["donut-reservations-center", "donut-reservations-legend", "res-today-list"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
}
function renderFacilityList(reservations, maintenance) {
  const tbody = document.getElementById("tbl-facility-list");
  if (!tbody) return;
  reservations = reservations || JSON.parse(localStorage.getItem("fa_reservations")) || [];
  maintenance = maintenance || JSON.parse(localStorage.getItem("fa_maintenance")) || [];

  const searchVal = (document.getElementById("facilityListSearch")?.value || "").toLowerCase();
  const statusFilter = document.getElementById("facilityAvailabilityFilter")?.value || "";

  const matched = FACILITY_INFO
    .filter(f => f.name.toLowerCase().includes(searchVal))
    .filter(f => {
      if (!statusFilter) return true;
      return facilityStatusFor(f.name, reservations, maintenance).status === statusFilter;
    });

  tableRefreshFns["tbl-facility-list"] = () => renderFacilityList(reservations, maintenance);
  const { start } = getTablePageInfo("tbl-facility-list", matched.length);
  const pageItems = matched.slice(start, start + TABLE_PAGE_SIZE);

  const isViewOnly = currentRole === "admin";

  tbody.innerHTML = "";
  pageItems.forEach(f => {
      const result = facilityStatusFor(f.name, reservations, maintenance);

      const badgeClass = result.status === "Available" ? "approved" : (result.status === "Maintenance" ? "maintenance" : "rejected");
      const actionHtml = result.status === "Available"
        ? `<button class="btn btn-primary btn-sm" onclick="reserveFacility('${f.name.replace(/'/g, "\\'")}')">Reserve</button>`
        : `<button class="btn btn-secondary btn-sm" onclick="reserveFacility('${f.name.replace(/'/g, "\\'")}')">View</button>`;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${f.name}</strong></td>
        <td>${f.capacity}</td>
        <td><span class="badge-status ${badgeClass}">${result.status}</span></td>
        ${isViewOnly ? "" : `<td>${actionHtml}</td>`}
      `;
      tbody.appendChild(tr);
    });
  renderTablePager("tbl-facility-list", matched.length);
}

window.reserveFacility = function(facilityName) {
  const facilitySection = document.getElementById("page-reservation");
  facilitySection.querySelectorAll(".subtab-btn").forEach(b => b.classList.remove("active"));
  facilitySection.querySelectorAll(".subtab-view").forEach(v => v.classList.remove("active-subtab"));
  facilitySection.querySelector('[data-subtab="res-new"]').classList.add("active");
  document.getElementById("res-new").classList.add("active-subtab");
  document.getElementById("resFacility").value = facilityName;
};

function renderReservationCalendar(reservations) {
  const tbody = document.getElementById("tbl-res-calendar");
  if (!tbody) return;
  const today = todayStr();
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const statusFilter = document.getElementById("resCalendarStatusFilter")?.value || "";

  const upcoming = reservations
    .filter(r => r.date >= today && r.status !== "Rejected")
    .filter(r => !statusFilter || r.status === statusFilter)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  tableRefreshFns["tbl-res-calendar"] = () => renderReservationCalendar(reservations);
  tbody.innerHTML = "";
  if (upcoming.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">No upcoming reservations.</td></tr>`;
    renderTablePager("tbl-res-calendar", 0);
    return;
  }
  const { start } = getTablePageInfo("tbl-res-calendar", upcoming.length);
  upcoming.slice(start, start + TABLE_PAGE_SIZE).forEach(r => {
    const dayName = dayNames[new Date(r.date + "T00:00:00").getDay()];
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${formatDisplayDate(r.date)}</td>
      <td>${dayName}</td>
      <td><strong>${r.facility}</strong></td>
      <td>${r.time}${r.endTime ? ' - ' + r.endTime : ''}</td>
      <td><span class="badge-status ${r.status.toLowerCase()}">${r.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
  renderTablePager("tbl-res-calendar", upcoming.length);
}

function renderReservationsTable(data) {
  const tbody = document.getElementById("tbl-reservations");
  if (!tbody) return;
  tableRefreshFns["tbl-reservations"] = () => renderReservationsTable(data);

  const search = (document.getElementById("resBookingsSearch")?.value || "").toLowerCase();
  const statusFilter = document.getElementById("resBookingsStatusFilter")?.value || "";

  // Keep the original array index attached to each row so Edit/Delete
  // still reference the correct entry in fa_reservations after filtering.
  const filtered = data
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => !search || `${item.facility} ${item.applicant} ${item.department || ''} ${item.purpose}`.toLowerCase().includes(search))
    .filter(({ item }) => !statusFilter || item.status === statusFilter);

  const isViewOnly = currentRole === "admin";

  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${isViewOnly ? 4 : 5}" style="text-align:center; color: var(--text-muted);">No bookings match your search.</td></tr>`;
    renderTablePager("tbl-reservations", 0);
    return;
  }

  const { start } = getTablePageInfo("tbl-reservations", filtered.length);
  filtered.slice(start, start + TABLE_PAGE_SIZE).forEach(({ item, idx }) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${item.facility}</strong></td>
      <td>${item.applicant}${item.department ? '<br><small style="color:var(--text-muted)">' + item.department + '</small>' : ''}</td>
      <td>${item.date} @ ${item.time}${item.endTime ? ' – ' + item.endTime : ''}</td>
      <td><span class="badge-status ${item.status.toLowerCase()}">${item.status}</span></td>
      ${isViewOnly ? "" : `
      <td>
        <button class="btn btn-secondary btn-sm" onclick="editReservation(${idx})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteReservation(${idx})">Del</button>
      </td>`}
    `;
    tbody.appendChild(tr);
  });
  renderTablePager("tbl-reservations", filtered.length);
}

function handleResSubmit(e) {
  e.preventDefault();
  if (currentRole === "admin") return; // Admin is monitoring-only for reservations
  const idx = document.getElementById("resEditIndex").value;
  const applicant = document.getElementById("resApplicant").value;
  const department = document.getElementById("resDepartment").value;
  const facility = document.getElementById("resFacility").value;
  const date = document.getElementById("resDate").value;
  const time = document.getElementById("resTime").value;
  const endTime = document.getElementById("resEndTime").value;
  const participants = document.getElementById("resParticipants").value;
  const purpose = document.getElementById("resPurpose").value;
  const remarks = document.getElementById("resRemarks").value;

  let res = JSON.parse(localStorage.getItem("fa_reservations")) || [];

  if (idx !== "") {
    res[parseInt(idx)] = { ...res[parseInt(idx)], applicant, department, facility, date, time, endTime, participants, purpose, remarks };
    document.getElementById("resEditIndex").value = "";
    document.getElementById("resSubmitBtn").textContent = "Submit Reservation Request";
    document.getElementById("form-res-title").textContent = "New Reservation";
  } else {
    res.push({ applicant, department, facility, date, time, endTime, participants, purpose, remarks, status: "Pending" });
  }

  localStorage.setItem("fa_reservations", JSON.stringify(res));
  document.getElementById("resForm").reset();
  renderAllViews();
}

window.editReservation = function(index) {
  let res = JSON.parse(localStorage.getItem("fa_reservations")) || [];
  const item = res[index];

  const facilitySection = document.getElementById("page-reservation");
  facilitySection.querySelectorAll(".subtab-btn").forEach(b => b.classList.remove("active"));
  facilitySection.querySelectorAll(".subtab-view").forEach(v => v.classList.remove("active-subtab"));
  facilitySection.querySelector('[data-subtab="res-new"]').classList.add("active");
  document.getElementById("res-new").classList.add("active-subtab");

  document.getElementById("resEditIndex").value = index;
  document.getElementById("resApplicant").value = item.applicant;
  document.getElementById("resDepartment").value = item.department || "";
  document.getElementById("resFacility").value = item.facility;
  document.getElementById("resDate").value = item.date;
  document.getElementById("resTime").value = item.time;
  document.getElementById("resEndTime").value = item.endTime || "";
  document.getElementById("resParticipants").value = item.participants || "";
  document.getElementById("resPurpose").value = item.purpose;
  document.getElementById("resRemarks").value = item.remarks || "";

  document.getElementById("resSubmitBtn").textContent = "Save Changes";
  document.getElementById("form-res-title").textContent = "Modify Reservation";
};

window.deleteReservation = function(index) {
  if(confirm("Confirm removal of this facility track entry?")) {
    let res = JSON.parse(localStorage.getItem("fa_reservations")) || [];
    res.splice(index, 1);
    localStorage.setItem("fa_reservations", JSON.stringify(res));
    renderAllViews();
  }
};

window.setResStatus = function(index, newStatus) {
  let res = JSON.parse(localStorage.getItem("fa_reservations")) || [];
  res[index].status = newStatus;
  localStorage.setItem("fa_reservations", JSON.stringify(res));
  renderAllViews();
};

function buildFacilityAvailabilityRows(reservations, maintenance, includeReservedByColumn, facilityList) {
  return (facilityList || FACILITIES).map(facility => {
    const result = facilityStatusFor(facility, reservations, maintenance);

    if (result.status === "Maintenance") {
      const availableAt = formatDisplayDate(result.detail.date) + " (post-maintenance)";
      return includeReservedByColumn
        ? `<tr><td><strong>${facility}</strong></td><td><span class="badge-status maintenance">Maintenance</span></td><td>—</td><td>Until ${formatDisplayDate(result.detail.date)}</td><td>${availableAt}</td></tr>`
        : `<tr><td><strong>${facility}</strong></td><td><span class="badge-status maintenance">Maintenance</span></td><td>Until ${formatDisplayDate(result.detail.date)}</td><td>${availableAt}</td></tr>`;
    }

    if (result.status === "Occupied") {
      const upcoming = result.detail;
      const slot = `${upcoming.date} @ ${upcoming.time}${upcoming.endTime ? ' – ' + upcoming.endTime : ''}`;
      const availableAt = upcoming.endTime ? `${upcoming.date} @ ${upcoming.endTime}` : 'Pending Schedule';
      return includeReservedByColumn
        ? `<tr><td><strong>${facility}</strong></td><td><span class="badge-status rejected">Occupied</span></td><td>${upcoming.applicant}</td><td>${slot}</td><td>${availableAt}</td></tr>`
        : `<tr><td><strong>${facility}</strong></td><td><span class="badge-status rejected">Occupied</span></td><td>${slot}</td><td>${availableAt}</td></tr>`;
    }

    return includeReservedByColumn
      ? `<tr><td><strong>${facility}</strong></td><td><span class="badge-status approved">Available</span></td><td>—</td><td>—</td><td>Now</td></tr>`
      : `<tr><td><strong>${facility}</strong></td><td><span class="badge-status approved">Available</span></td><td>—</td><td>Now</td></tr>`;
  }).join("");
}

function renderFacilityAvailability(reservations, maintenance) {
  maintenance = maintenance || JSON.parse(localStorage.getItem("fa_maintenance")) || [];
  const fullTbody = document.getElementById("tbl-facility-availability");
  if (fullTbody) {
    tableRefreshFns["tbl-facility-availability"] = () => renderFacilityAvailability(reservations, maintenance);
    const { start } = getTablePageInfo("tbl-facility-availability", FACILITIES.length);
    const pageFacilities = FACILITIES.slice(start, start + TABLE_PAGE_SIZE);
    fullTbody.innerHTML = buildFacilityAvailabilityRows(reservations, maintenance, true, pageFacilities);
    renderTablePager("tbl-facility-availability", FACILITIES.length);
  }
}

// MAINTENANCE SCHEDULE
function bindMaintenanceForm() {
  const maintenanceForm = document.getElementById("maintenanceForm");
  if (!maintenanceForm) return; // Not present on view-only pages (e.g. Admin)
  maintenanceForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const facility = document.getElementById("maintFacility").value;
    const date = document.getElementById("maintDate").value;
    const status = document.getElementById("maintStatus").value;

    let maintenance = JSON.parse(localStorage.getItem("fa_maintenance")) || [];
    maintenance.push({ id: generateId("mt"), facility, date, status });
    localStorage.setItem("fa_maintenance", JSON.stringify(maintenance));

    maintenanceForm.reset();
    renderAllViews();
  });
}

function renderMaintenanceTable(maintenance) {
  const tbody = document.getElementById("tbl-maintenance");
  if (!tbody) return;
  tableRefreshFns["tbl-maintenance"] = () => renderMaintenanceTable(maintenance);

  const search = (document.getElementById("maintenanceSearch")?.value || "").toLowerCase();
  const statusFilter = document.getElementById("maintenanceStatusFilter")?.value || "";
  const filtered = maintenance
    .filter(item => !search || item.facility.toLowerCase().includes(search))
    .filter(item => !statusFilter || item.status === statusFilter);

  const isViewOnly = currentRole === "admin";

  const { start } = getTablePageInfo("tbl-maintenance", filtered.length);
  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${isViewOnly ? 3 : 4}" style="text-align:center; color: var(--text-muted);">No maintenance entries match your search.</td></tr>`;
    renderTablePager("tbl-maintenance", 0);
    return;
  }
  filtered.slice(start, start + TABLE_PAGE_SIZE).forEach(item => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${item.facility}</strong></td>
      <td>${formatDisplayDate(item.date)}</td>
      <td><span class="badge-status ${item.status.toLowerCase()}">${item.status}</span></td>
      ${isViewOnly ? "" : `<td><button class="btn btn-danger btn-sm" onclick="deleteMaintenance('${item.id}')">Delete</button></td>`}
    `;
    tbody.appendChild(tr);
  });
  renderTablePager("tbl-maintenance", filtered.length);
}

window.deleteMaintenance = function(id) {
  if (confirm("Remove this maintenance schedule entry?")) {
    let maintenance = JSON.parse(localStorage.getItem("fa_maintenance")) || [];
    maintenance = maintenance.filter(m => m.id !== id);
    localStorage.setItem("fa_maintenance", JSON.stringify(maintenance));
    renderAllViews();
  }
};

function renderReservationHistory(reservations) {
  const tbody = document.getElementById("tbl-res-history");
  if (!tbody) return;
  const today = todayStr();
  const search = (document.getElementById("resHistorySearch")?.value || "").toLowerCase();
  const past = reservations
    .filter(r => r.date < today)
    .filter(r => !search || `${r.facility} ${r.applicant} ${r.purpose}`.toLowerCase().includes(search))
    .sort((a, b) => b.date.localeCompare(a.date));

  tableRefreshFns["tbl-res-history"] = () => renderReservationHistory(reservations);
  tbody.innerHTML = "";
  if (past.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">No past reservations yet.</td></tr>`;
    renderTablePager("tbl-res-history", 0);
    return;
  }
  const { start } = getTablePageInfo("tbl-res-history", past.length);
  past.slice(start, start + TABLE_PAGE_SIZE).forEach(r => {
    const tr = document.createElement("tr");
    const displayStatus = r.status === "Rejected" ? "Rejected" : "Completed";
    tr.innerHTML = `
      <td>${formatDisplayDate(r.date)}</td>
      <td><strong>${r.facility}</strong></td>
      <td>${r.applicant}</td>
      <td>${r.purpose}</td>
      <td><span class="badge-status ${displayStatus.toLowerCase()}">${displayStatus}</span></td>
    `;
    tbody.appendChild(tr);
  });
  renderTablePager("tbl-res-history", past.length);
}

// ============================================================
// VISITOR MANAGEMENT MODULE
// ============================================================

function renderVisitorDashboard(visitors) {
// Dashboard Visitor Management snapshot is intentionally empty/zeroed.
  ["vis-stat-today", "vis-stat-inside", "vis-stat-checkedout", "vis-stat-expected"].forEach(id => setText(id, 0));
  ["donut-visitors", "bar-visitors", "donut-visitors-legend", "donut-visitors-center", "vis-recent-list"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
}
function getVisitors() {
  return JSON.parse(localStorage.getItem("fa_visitors")) || [];
}
function saveVisitors(list) {
  localStorage.setItem("fa_visitors", JSON.stringify(list));
}

function handleVisitorSubmit(e) {
  e.preventDefault();
  if (currentRole === "admin") return; // Admin is monitoring-only for visitor management
  const editId = document.getElementById("vEditId").value;

  const record = {
    firstName: document.getElementById("vFirstName").value,
    lastName: document.getElementById("vLastName").value,
    contact: document.getElementById("vContact").value,
    email: document.getElementById("vEmail").value,
    company: document.getElementById("vCompany").value,
    type: document.getElementById("vType").value,
    purpose: document.getElementById("vPurpose").value,
    employeeToVisit: document.getElementById("vEmployee").value,
    department: document.getElementById("vDepartment").value,
    date: document.getElementById("vDate").value,
    time: document.getElementById("vTime").value,
    endTime: document.getElementById("vEndTime").value,
    idPresented: document.getElementById("vIdPresented").value
  };

  let visitors = getVisitors();

  if (editId) {
    const idx = visitors.findIndex(v => v.id === editId);
    if (idx !== -1) {
      visitors[idx] = { ...visitors[idx], ...record };
    }
    document.getElementById("vEditId").value = "";
    document.getElementById("vSubmitBtn").textContent = "Submit";
    document.getElementById("form-visitor-title").textContent = "Visitor Information";
  } else {
    visitors.push({
      id: generateId("vis"),
      ...record,
      checkedInAt: "",
      checkedOutAt: "",
      remarks: "",
      status: "Expected"
    });
  }

  saveVisitors(visitors);
  document.getElementById("visitorForm").reset();
  renderAllViews();
}

function renderVisitorsTable() {
  const tbody = document.getElementById("tbl-visitors");
  if (!tbody) return;
  const visitors = getVisitors();
  const search = (document.getElementById("visitorListSearch")?.value || "").toLowerCase();
  const typeFilter = document.getElementById("visitorTypeFilter")?.value || "";
  const statusFilter = document.getElementById("visitorStatusFilter")?.value || "";

  const filtered = visitors
    .filter(v => `${v.firstName} ${v.lastName}`.toLowerCase().includes(search))
    .filter(v => !typeFilter || v.type === typeFilter)
    .filter(v => !statusFilter || v.status === statusFilter);

  const isViewOnly = currentRole === "admin";

  tableRefreshFns["tbl-visitors"] = renderVisitorsTable;
  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${isViewOnly ? 6 : 7}" style="text-align:center; color: var(--text-muted);">No visitors match your search.</td></tr>`;
    renderTablePager("tbl-visitors", 0);
    return;
  }

  const { start } = getTablePageInfo("tbl-visitors", filtered.length);
  filtered.slice(start, start + TABLE_PAGE_SIZE).forEach(v => {
    const statusClass = v.status.toLowerCase().replace(/\s+/g, '-');
    const checkoutBtn = v.status === "Inside"
      ? `<button class="btn btn-secondary btn-sm" onclick="quickCheckOut('${v.id}')">Check-Out</button>`
      : "";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${v.firstName} ${v.lastName}</strong>${v.company ? '<br><small style="color:var(--text-muted)">' + v.company + '</small>' : ''}</td>
      <td>${v.type}</td>
      <td>${v.purpose}</td>
      <td>${v.checkedInAt || '—'}</td>
      <td>${v.checkedOutAt || '—'}</td>
      <td><span class="badge-status ${statusClass}">${v.status}</span></td>
      ${isViewOnly ? "" : `
      <td>
        <button class="btn btn-secondary btn-sm" onclick="viewVisitor('${v.id}')">View</button>
        <button class="btn btn-secondary btn-sm" onclick="editVisitor('${v.id}')">Edit</button>
        ${checkoutBtn}
        <button class="btn btn-secondary btn-sm" onclick="printVisitorPass('${v.id}')">Print Pass</button>
      </td>`}
    `;
    tbody.appendChild(tr);
  });
  renderTablePager("tbl-visitors", filtered.length);
}

window.editVisitor = function(id) {
  const visitors = getVisitors();
  const v = visitors.find(x => x.id === id);
  if (!v) return;

  const section = document.getElementById("page-visitor");
  section.querySelectorAll(".subtab-btn").forEach(b => b.classList.remove("active"));
  section.querySelectorAll(".subtab-view").forEach(view => view.classList.remove("active-subtab"));
  section.querySelector('[data-subtab="vis-registration"]').classList.add("active");
  document.getElementById("vis-registration").classList.add("active-subtab");

  document.getElementById("vEditId").value = v.id;
  document.getElementById("vFirstName").value = v.firstName;
  document.getElementById("vLastName").value = v.lastName;
  document.getElementById("vContact").value = v.contact;
  document.getElementById("vEmail").value = v.email;
  document.getElementById("vCompany").value = v.company;
  document.getElementById("vType").value = v.type;
  document.getElementById("vPurpose").value = v.purpose;
  document.getElementById("vEmployee").value = v.employeeToVisit;
  document.getElementById("vDepartment").value = v.department;
  document.getElementById("vDate").value = v.date;
  document.getElementById("vTime").value = v.time;
  document.getElementById("vIdPresented").value = v.idPresented;
  document.getElementById("vSubmitBtn").textContent = "Save Changes";
  document.getElementById("form-visitor-title").textContent = "Edit Visitor Information";
};

window.quickCheckOut = function(id) {
  let visitors = getVisitors();
  const v = visitors.find(x => x.id === id);
  if (!v) return;
  v.status = "Checked Out";
  v.checkedOutAt = formatTimestamp(new Date());
  saveVisitors(visitors);
  renderAllViews();
};

// VISITOR DETAILS MODAL
function bindVisitorDetailModal() {
  document.getElementById("visitorDetailsModalClose").addEventListener("click", () => {
    document.getElementById("visitorDetailsModal").classList.remove("show");
  });
  document.getElementById("visitorDetailsModal").addEventListener("click", (e) => {
    if (e.target.id === "visitorDetailsModal") e.target.classList.remove("show");
  });
  document.getElementById("visitorPassModalClose").addEventListener("click", () => {
    document.getElementById("visitorPassModal").classList.remove("show");
  });
  document.getElementById("visitorPassModal").addEventListener("click", (e) => {
    if (e.target.id === "visitorPassModal") e.target.classList.remove("show");
  });
  document.getElementById("vdPrintPassBtn").addEventListener("click", () => {
    const id = document.getElementById("visitorDetailsModal").getAttribute("data-visitor-id");
    document.getElementById("visitorDetailsModal").classList.remove("show");
    printVisitorPass(id);
  });
}

window.viewVisitor = function(id) {
  const visitors = getVisitors();
  const v = visitors.find(x => x.id === id);
  if (!v) return;

  document.getElementById("visitorDetailsModal").setAttribute("data-visitor-id", id);
  setText("vdName", `${v.firstName} ${v.lastName}`);
  setText("vdCompany", v.company || "—");
  setText("vdType", v.type);
  setText("vdPurpose", v.purpose);
  setText("vdEmployee", v.employeeToVisit || "—");
  setText("vdContact", v.contact || "—");
  setText("vdId", v.idPresented || "—");
  setText("vdStatus", v.status);
  setText("vdCheckIn", v.checkedInAt || "—");
  setText("vdCheckOut", v.checkedOutAt || "—");
  setText("vdRemarks", v.remarks || "—");

  const initials = (v.firstName[0] || "") + (v.lastName[0] || "");
  const initialsEl = document.getElementById("vdInitials");
  initialsEl.style.display = "flex";
  initialsEl.textContent = initials.toUpperCase();

  document.getElementById("visitorDetailsModal").classList.add("show");
};

window.printVisitorPass = function(id) {
  const visitors = getVisitors();
  const v = visitors.find(x => x.id === id);
  if (!v) return;

  setText("passVisitorId", id.replace("vis", "").slice(-6));
  setText("passName", `${v.firstName} ${v.lastName}`);
  setText("passType", v.type);
  setText("passPurpose", v.purpose);
  setText("passEmployee", `${v.employeeToVisit || '—'}${v.department ? ' (' + v.department + ')' : ''}`);
  setText("passCheckIn", v.checkedInAt || "Not yet checked in");

  document.getElementById("visitorPassModal").classList.add("show");
};

// VISITOR REPORTS
// ============================================================
// REPORTS FILTER HELPERS (search + date range, shared by all
// Reports tabs: Visitor, Contract, Legal, Document, Facility)
// ============================================================

function reportTextMatch(fields, search) {
  if (!search) return true;
  const s = search.toLowerCase();
  return fields.some(f => (f || "").toString().toLowerCase().includes(s));
}

function reportDateMatch(dateStr, from, to) {
  if (!from && !to) return true;
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return true;
  const d = dateStr.slice(0, 10);
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
}

window.generateVisitorReport = function() {
  const type = document.getElementById("visitorReportType").value;
  const search = document.getElementById("visitorReportSearch").value.trim();
  const dateFrom = document.getElementById("visitorReportDateFrom").value;
  const dateTo = document.getElementById("visitorReportDateTo").value;
  const titleEl = document.getElementById("visitorReportTitle");
  const tbody = document.getElementById("tbl-visitor-report-table");

  if (!type) {
    titleEl.textContent = "Select a report above";
    tbody.innerHTML = "";
    return;
  }

  const visitors = getVisitors();
  const today = todayStr();
  const now = new Date();
  let result = [];
  let title = "";

  if (type === "daily") {
    result = visitors.filter(v => v.date === today);
    title = "Daily Visitors — " + formatDisplayDate(today);
  } else if (type === "weekly") {
    const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];
    result = visitors.filter(v => v.date >= weekAgoStr && v.date <= today);
    title = "Weekly Visitors (Last 7 Days)";
  } else if (type === "monthly") {
    const month = now.getMonth(), year = now.getFullYear();
    result = visitors.filter(v => {
      const d = new Date(v.date + "T00:00:00");
      return d.getMonth() === month && d.getFullYear() === year;
    });
    title = "Monthly Visitors — " + now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  } else if (type === "type") {
    result = [...visitors].sort((a, b) => a.type.localeCompare(b.type));
    title = "Visitors by Type";
  } else if (type === "frequent") {
    const counts = {};
    visitors.forEach(v => { if (v.company) counts[v.company] = (counts[v.company] || 0) + 1; });
    const frequentCompanies = Object.keys(counts).filter(c => counts[c] > 1);
    result = visitors.filter(v => frequentCompanies.includes(v.company));
    title = "Frequently Visiting Clients";
  } else if (type === "history") {
    result = visitors;
    title = "Visitor History (Full Log)";
  } else if (type === "inside") {
    result = visitors.filter(v => v.status === "Inside");
    title = "Visitors Currently Inside";
  } else if (type === "logs") {
    result = [...visitors].sort((a, b) => (b.date + (b.checkedInAt || '')).localeCompare(a.date + (a.checkedInAt || '')));
    title = "Visitor Logs";
  }

  result = result.filter(v =>
    reportTextMatch([`${v.firstName} ${v.lastName}`, v.type, v.purpose, v.status, v.company], search) &&
    reportDateMatch(v.date, dateFrom, dateTo)
  );

  titleEl.textContent = title + ` (${result.length} record${result.length === 1 ? '' : 's'})`;
  tbody.innerHTML = "";
  if (result.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">No records found.</td></tr>`;
    return;
  }
  result.forEach(v => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${v.firstName} ${v.lastName}</td>
      <td>${v.type}</td>
      <td>${v.purpose}</td>
      <td>${v.checkedInAt || '—'}</td>
      <td>${v.checkedOutAt || '—'}</td>
      <td>${v.status}</td>
    `;
    tbody.appendChild(tr);
  });
};

window.clearVisitorReportFilters = function() {
  document.getElementById("visitorReportSearch").value = "";
  document.getElementById("visitorReportDateFrom").value = "";
  document.getElementById("visitorReportDateTo").value = "";
  generateVisitorReport();
};

// ============================================================
// DOCUMENT MANAGEMENT MODULE (SEPARATED BY TYPE, SEARCHABLE)
// ============================================================

function generateDocId() {
  return "doc" + Date.now() + Math.floor(Math.random() * 1000);
}

function buildDocumentSections(docs, containerId, deleteFnName) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  if (docs.length === 0) {
    container.innerHTML = `<div class="doc-empty-state">No documents found for this search or type.</div>`;
    return;
  }

  const categories = [...new Set(docs.map(d => d.category || "Uncategorized"))];

  categories.forEach(cat => {
    const items = docs.filter(d => (d.category || "Uncategorized") === cat);
    if (items.length === 0) return;

    const section = document.createElement("div");
    section.className = "doc-section";

    const header = document.createElement("div");
    header.className = "doc-section-header";
    header.innerHTML = `<h3>${cat}</h3><span class="doc-section-count">${items.length}</span>`;
    section.appendChild(header);

    const grid = document.createElement("div");
    grid.className = "file-grid";
    items.forEach(item => {
      const card = document.createElement("div");
      card.className = "file-card";
      card.innerHTML = `
        <div>
          <div class="file-title">📄 ${item.name}</div>
          <div class="file-date">Indexed: ${item.date}</div>
        </div>
        <div class="file-actions">
          <button class="btn btn-secondary btn-sm" onclick="alert('Downloading record file mock binary pipeline streams...')">Download</button>
          <button class="btn btn-danger btn-sm" onclick="${deleteFnName}('${item.id}')">Delete</button>
        </div>
      `;
      grid.appendChild(card);
    });
    section.appendChild(grid);
    container.appendChild(section);
  });
}

function getFilteredDocs(storageKey, searchId, categoryFilterId) {
  const docs = JSON.parse(localStorage.getItem(storageKey)) || [];
  const search = (document.getElementById(searchId)?.value || "").toLowerCase();
  const categoryFilter = document.getElementById(categoryFilterId)?.value || "";
  return docs
    .filter(d => d.name.toLowerCase().includes(search))
    .filter(d => !categoryFilter || d.category === categoryFilter);
}

function renderDocumentsGrid() {
  const filtered = getFilteredDocs("fa_documents", "docSearch", "docCategoryFilter");
  buildDocumentSections(filtered, "doc-sections-admin", "deleteDocument");
}

function handleDocSubmit(e) {
  e.preventDefault();
  const name = document.getElementById("docName").value;
  const category = document.getElementById("docCategory").value;
  const today = todayStr();

  let docs = JSON.parse(localStorage.getItem("fa_documents")) || [];
  docs.push({ id: generateDocId(), name, category, date: today });
  localStorage.setItem("fa_documents", JSON.stringify(docs));

  document.getElementById("docForm").reset();
  renderAllViews();
}

window.deleteDocument = function(id) {
  if (confirm("Permanently strip file from internal storage nodes?")) {
    let docs = JSON.parse(localStorage.getItem("fa_documents")) || [];
    docs = docs.filter(d => d.id !== id);
    localStorage.setItem("fa_documents", JSON.stringify(docs));
    renderAllViews();
  }
};

function renderDocumentsGridHr() {
  const filtered = getFilteredDocs("fa_documents_hr", "docSearchHr", "docCategoryFilterHr");
  buildDocumentSections(filtered, "doc-sections-hr", "deleteDocumentHr");
}

function handleDocSubmitHr(e) {
  e.preventDefault();
  const name = document.getElementById("docNameHr").value;
  const category = document.getElementById("docCategoryHr").value;
  const today = todayStr();

  let docs = JSON.parse(localStorage.getItem("fa_documents_hr")) || [];
  docs.push({ id: generateDocId(), name, category, date: today });
  localStorage.setItem("fa_documents_hr", JSON.stringify(docs));

  document.getElementById("docFormHr").reset();
  renderAllViews();
}

window.deleteDocumentHr = function(id) {
  if (confirm("Permanently strip file from HR storage nodes?")) {
    let docs = JSON.parse(localStorage.getItem("fa_documents_hr")) || [];
    docs = docs.filter(d => d.id !== id);
    localStorage.setItem("fa_documents_hr", JSON.stringify(docs));
    renderAllViews();
  }
};

// ============================================================
// CONTRACT MANAGEMENT MODULE
// ============================================================

function bindContractForm() {
  document.getElementById("contractForm").addEventListener("submit", handleContractSubmit);
}

function getContracts() {
  return JSON.parse(localStorage.getItem("fa_contracts")) || [];
}
function saveContracts(list) {
  localStorage.setItem("fa_contracts", JSON.stringify(list));
}

function renderContractDashboard(contracts) {
// Dashboard Contract Management snapshot is intentionally empty/zeroed.
  ["contract-stat-total", "contract-stat-active", "contract-stat-expiring", "contract-stat-expired", "contract-stat-draft", "contract-stat-pending"].forEach(id => setText(id, 0));
  ["donut-contracts", "bar-contracts", "donut-contracts-legend", "donut-contracts-center", "contract-recent-list"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
}
function renderContractsTable() {
  const tbody = document.getElementById("tbl-contracts");
  if (!tbody) return;
  const contracts = getContracts();
  const search = (document.getElementById("contractSearch")?.value || "").toLowerCase();
  const typeFilter = document.getElementById("contractTypeFilter")?.value || "";
  const statusFilter = document.getElementById("contractStatusFilter")?.value || "";

  const filtered = contracts
    .filter(c => c.number.toLowerCase().includes(search) || c.name.toLowerCase().includes(search) || c.party.toLowerCase().includes(search))
    .filter(c => !typeFilter || c.type === typeFilter)
    .filter(c => !statusFilter || c.status === statusFilter);

  tableRefreshFns["tbl-contracts"] = renderContractsTable;
  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted);">No contracts match your search.</td></tr>`;
    renderTablePager("tbl-contracts", 0);
    return;
  }

  const { start } = getTablePageInfo("tbl-contracts", filtered.length);
  const isHr = currentRole === "hr";
  filtered.slice(start, start + TABLE_PAGE_SIZE).forEach(item => {
    const statusClass = item.status.toLowerCase().replace(/\s+/g, '-');
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${item.number}</strong></td>
      <td>${item.name}</td>
      <td>${item.type}</td>
      <td>${item.party}</td>
      <td><span class="badge-status ${statusClass}">${item.status}</span>${item.terminationRequested ? '<br><span class="badge-status pending-approval" style="margin-top:4px; display:inline-block;">Termination Requested</span>' : ''}</td>
      <td>${formatDisplayDate(item.end)}</td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="viewContract('${item.id}')">View</button>
        ${isHr ? "" : `
        <button class="btn btn-secondary btn-sm" onclick="editContract('${item.id}')">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteContract('${item.id}')">Del</button>
        `}
      </td>
    `;
    tbody.appendChild(tr);
  });
  renderTablePager("tbl-contracts", filtered.length);
}

function handleContractSubmit(e) {
  e.preventDefault();
  const editId = document.getElementById("contractEditIndex").value;
  const record = {
    number: document.getElementById("contractNumber").value,
    name: document.getElementById("contractName").value,
    type: document.getElementById("contractType").value,
    party: document.getElementById("contractParty").value,
    start: document.getElementById("contractStart").value,
    end: document.getElementById("contractEnd").value,
    startTime: document.getElementById("contractStartTime").value,
    endTime: document.getElementById("contractEndTime").value,
    renewalOption: document.getElementById("contractRenewalOption").value,
    status: document.getElementById("contractStatus").value,
    description: document.getElementById("contractDescription").value
  };

  let contracts = getContracts();

  if (editId) {
    const idx = contracts.findIndex(c => c.id === editId);
    if (idx !== -1) contracts[idx] = { ...contracts[idx], ...record };
    document.getElementById("contractEditIndex").value = "";
    document.getElementById("contractSubmitBtn").textContent = "Save Contract";
    document.getElementById("form-contract-title").textContent = "Add New Contract";
  } else {
    contracts.push({ id: generateId("ct"), ...record, attachments: [], terminationRequested: false, terminationReason: "" });
  }

  saveContracts(contracts);
  document.getElementById("contractForm").reset();
  renderAllViews();
}

window.editContract = function(id) {
  if (currentRole === "hr") return;
  const contracts = getContracts();
  const item = contracts.find(c => c.id === id);
  if (!item) return;

  const section = document.getElementById("page-contract");
  section.querySelectorAll(".subtab-btn").forEach(b => b.classList.remove("active"));
  section.querySelectorAll(".subtab-view").forEach(v => v.classList.remove("active-subtab"));
  section.querySelector('[data-subtab="contract-add"]').classList.add("active");
  document.getElementById("contract-add").classList.add("active-subtab");

  document.getElementById("contractEditIndex").value = id;
  document.getElementById("contractNumber").value = item.number;
  document.getElementById("contractName").value = item.name;
  document.getElementById("contractType").value = item.type;
  document.getElementById("contractParty").value = item.party;
  document.getElementById("contractStart").value = item.start;
  document.getElementById("contractEnd").value = item.end;
  document.getElementById("contractStartTime").value = item.startTime || "";
  document.getElementById("contractEndTime").value = item.endTime || "";
  document.getElementById("contractRenewalOption").value = item.renewalOption;
  document.getElementById("contractStatus").value = item.status;
  document.getElementById("contractDescription").value = item.description || "";

  document.getElementById("contractSubmitBtn").textContent = "Save Changes";
  document.getElementById("form-contract-title").textContent = "Edit Contract";
};

window.deleteContract = function(id) {
  if (currentRole === "hr") return;
  if (confirm("Confirm deletion of this contract record?")) {
    let contracts = getContracts();
    contracts = contracts.filter(c => c.id !== id);
    saveContracts(contracts);
    renderAllViews();
  }
};

function bindContractModal() {
  document.getElementById("contractDetailsModalClose").addEventListener("click", () => {
    document.getElementById("contractDetailsModal").classList.remove("show");
  });
  document.getElementById("contractDetailsModal").addEventListener("click", (e) => {
    if (e.target.id === "contractDetailsModal") e.target.classList.remove("show");
  });
  document.getElementById("cdUploadAttachmentBtn").addEventListener("click", () => {
    const id = document.getElementById("contractDetailsModal").getAttribute("data-contract-id");
    const name = prompt("Enter attachment file name:");
    if (!name) return;
    let contracts = getContracts();
    const c = contracts.find(x => x.id === id);
    if (!c) return;
    c.attachments = c.attachments || [];
    c.attachments.push(name);
    saveContracts(contracts);
    viewContract(id);
    renderAllViews();
  });
}

const CONTRACT_STAGES = ["Draft", "Pending Approval", "Active", "Expired", "Terminated"];

window.viewContract = function(id) {
  const contracts = getContracts();
  const c = contracts.find(x => x.id === id);
  if (!c) return;

  document.getElementById("contractDetailsModal").setAttribute("data-contract-id", id);
  setText("cdTitle", c.name);
  setText("cdNumber", c.number);
  setText("cdParty", c.party);
  setText("cdApproved", c.status === "Active" ? "Legal Management" : "—");
  setText("cdStart", formatDisplayDate(c.start));
  setText("cdEnd", formatDisplayDate(c.end));
  setText("cdStartTime", formatDisplayTime(c.startTime));
  setText("cdEndTime", formatDisplayTime(c.endTime));
  setText("cdStatus", c.status);
  setText("cdDescription", c.description || "No terms provided.");

  const termBox = document.getElementById("cdTerminationBox");
  if (c.terminationRequested) {
    termBox.style.display = "block";
    setText("cdTerminationReason", c.terminationReason || "—");
    setText("cdTerminationDate", c.terminationRequestedAt || "—");
  } else {
    termBox.style.display = "none";
  }

  const progressEl = document.getElementById("cdApprovalProgress");
  progressEl.innerHTML = "";
  const currentIndex = CONTRACT_STAGES.indexOf(c.status);
  CONTRACT_STAGES.forEach((stage, i) => {
    const li = document.createElement("li");
    li.className = i <= currentIndex ? "timeline-done" : "timeline-pending";
    li.textContent = stage;
    progressEl.appendChild(li);
  });

  const attachEl = document.getElementById("cdAttachments");
  attachEl.innerHTML = "";
  if (!c.attachments || c.attachments.length === 0) {
    attachEl.innerHTML = `<li style="list-style:none; color: var(--text-muted); padding-left:0;">No attachments uploaded.</li>`;
  } else {
    c.attachments.forEach(a => {
      const li = document.createElement("li");
      li.textContent = a;
      attachEl.appendChild(li);
    });
  }

  document.getElementById("contractDetailsModal").classList.add("show");
};

window.resolveTermination = function(action) {
  const id = document.getElementById("contractDetailsModal").getAttribute("data-contract-id");
  let contracts = getContracts();
  const c = contracts.find(x => x.id === id);
  if (!c) return;

  if (action === "approve") {
    c.status = "Terminated";
    c.terminationRequested = false;
  } else {
    c.terminationRequested = false;
    c.terminationReason = "";
  }
  saveContracts(contracts);

  let terminations = JSON.parse(localStorage.getItem("fa_contract_terminations")) || [];
  const t = terminations.find(x => x.contractId === id && x.status === "Pending Approval");
  if (t) t.status = action === "approve" ? "Approved" : "Rejected";
  localStorage.setItem("fa_contract_terminations", JSON.stringify(terminations));

  document.getElementById("contractDetailsModal").classList.remove("show");
  renderAllViews();
};

// ============================================================
// CONTRACT MANAGEMENT (USER VIEW)
// ============================================================

function renderContractRenewals(contracts) {
  const tbody = document.getElementById("tbl-contract-renewals");
  if (!tbody) return;
  const today = new Date();
  const search = (document.getElementById("contractRenewalsSearch")?.value || "").toLowerCase();

  const nearing = contracts
    .filter(c => c.status !== "Expired" && c.status !== "Terminated")
    .map(c => ({ ...c, daysRemaining: Math.ceil((new Date(c.end) - today) / (1000 * 60 * 60 * 24)) }))
    .filter(c => c.daysRemaining <= 60)
    .filter(c => !search || `${c.name} ${c.party}`.toLowerCase().includes(search))
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  tableRefreshFns["tbl-contract-renewals"] = () => renderContractRenewals(contracts);
  tbody.innerHTML = "";
  if (nearing.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No contracts nearing expiration.</td></tr>`;
    renderTablePager("tbl-contract-renewals", 0);
  } else {
    const { start } = getTablePageInfo("tbl-contract-renewals", nearing.length);
    nearing.slice(start, start + TABLE_PAGE_SIZE).forEach(c => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${c.party}</strong><br><small style="color:var(--text-muted)">${c.name}</small></td>
        <td>${c.daysRemaining} days</td>
        <td>${formatDisplayDate(c.end)}</td>
        <td>
          <button class="btn btn-primary btn-sm" onclick="renewContract('${c.id}')">Renew Now</button>
          <button class="btn btn-secondary btn-sm" onclick="archiveContract('${c.id}')">Archive</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    renderTablePager("tbl-contract-renewals", nearing.length);
  }

  const banner = document.getElementById("contract-alert-banner");
  const expiringSoon = nearing.filter(c => c.daysRemaining <= 30);
  if (expiringSoon.length > 0) {
    banner.classList.add("show");
    banner.innerHTML = expiringSoon.map(c => `⚠ ${c.type} Contract "${c.name}" (${c.party}) expires in ${c.daysRemaining} days.`).join("<br>");
  } else {
    banner.classList.remove("show");
  }
}

window.renewContract = function(id) {
  let contracts = getContracts();
  const c = contracts.find(x => x.id === id);
  if (!c) return;
  const newEnd = new Date(c.end);
  newEnd.setFullYear(newEnd.getFullYear() + 1);
  c.end = newEnd.toISOString().split('T')[0];
  c.status = "Active";
  saveContracts(contracts);
  renderAllViews();
};

window.archiveContract = function(id) {
  let contracts = getContracts();
  const c = contracts.find(x => x.id === id);
  if (!c) return;
  c.status = "Terminated";
  saveContracts(contracts);
  renderAllViews();
};

window.generateContractReport = function() {
  const type = document.getElementById("contractReportType").value;
  const search = document.getElementById("contractReportSearch").value.trim();
  const dateFrom = document.getElementById("contractReportDateFrom").value;
  const dateTo = document.getElementById("contractReportDateTo").value;
  const titleEl = document.getElementById("contractReportTitle");
  const tbody = document.getElementById("tbl-contract-report-table");

  if (!type) {
    titleEl.textContent = "Select a report above";
    tbody.innerHTML = "";
    return;
  }

  const contracts = getContracts();
  const today = new Date();
  let result = [];
  let title = "";

  if (type === "active") {
    result = contracts.filter(c => c.status === "Active");
    title = "Active Contracts";
  } else if (type === "expired") {
    result = contracts.filter(c => c.status === "Expired");
    title = "Expired Contracts";
  } else if (type === "nearexpiry") {
    result = contracts.filter(c => {
      const days = Math.ceil((new Date(c.end) - today) / (1000 * 60 * 60 * 24));
      return days <= 30 && days >= 0 && c.status !== "Expired" && c.status !== "Terminated";
    });
    title = "Contracts Near Expiration (30 Days)";
  } else if (type === "client") {
    result = contracts.filter(c => c.type === "Client");
    title = "Client Contracts";
  } else if (type === "employee") {
    result = contracts.filter(c => c.type === "Employee");
    title = "Employee Contracts";
  } else if (type === "supplier") {
    result = contracts.filter(c => c.type === "Supplier");
    title = "Supplier Contracts";
  } else if (type === "renewal") {
    result = contracts.filter(c => c.renewalOption === "Auto Renewal");
    title = "Renewal Report (Auto Renewal Contracts)";
  }

  result = result.filter(c =>
    reportTextMatch([c.number, c.name, c.type, c.party, c.status], search) &&
    reportDateMatch(c.end, dateFrom, dateTo)
  );

  titleEl.textContent = title + ` (${result.length} record${result.length === 1 ? '' : 's'})`;
  tbody.innerHTML = "";
  if (result.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">No records found.</td></tr>`;
    return;
  }
  result.forEach(c => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${c.number}</td>
      <td>${c.name}</td>
      <td>${c.type}</td>
      <td>${c.party}</td>
      <td>${c.status}</td>
      <td>${formatDisplayDate(c.end)}</td>
    `;
    tbody.appendChild(tr);
  });
};

window.clearContractReportFilters = function() {
  document.getElementById("contractReportSearch").value = "";
  document.getElementById("contractReportDateFrom").value = "";
  document.getElementById("contractReportDateTo").value = "";
  generateContractReport();
};

// ============================================================
// LEGAL / DOCUMENT / FACILITY REPORTS (Reports module)
// ============================================================

window.generateLegalReport = function() {
  const type = document.getElementById("legalReportType").value;
  const search = document.getElementById("legalReportSearch").value.trim();
  const dateFrom = document.getElementById("legalReportDateFrom").value;
  const dateTo = document.getElementById("legalReportDateTo").value;
  const titleEl = document.getElementById("legalReportTitle");
  const tbody = document.getElementById("tbl-legal-report-table");

  if (!type) {
    titleEl.textContent = "Select a report above";
    tbody.innerHTML = "";
    return;
  }

  const legalDocs = JSON.parse(localStorage.getItem("fa_legal_documents")) || [];
  const permits = JSON.parse(localStorage.getItem("fa_permits")) || [];
  const cases = JSON.parse(localStorage.getItem("fa_legal_cases")) || [];
  const today = new Date();
  let rows = [];
  let title = "";

  if (type === "documents") {
    rows = legalDocs.map(d => ({ a: d.name, b: d.category, c: d.status, d: d.issue }));
    title = "Legal Documents";
  } else if (type === "permits") {
    rows = permits.map(p => ({ a: p.permit, b: "Permit / License", c: p.status, d: p.expires }));
    title = "Permits & Licenses";
  } else if (type === "expiring") {
    rows = permits
      .filter(p => Math.ceil((new Date(p.expires) - today) / (1000 * 60 * 60 * 24)) <= 30)
      .map(p => ({ a: p.permit, b: "Permit / License", c: p.status, d: p.expires }));
    title = "Expiring Permits (30 Days)";
  } else if (type === "cases-open") {
    rows = cases.filter(c => c.status === "Open").map(c => ({ a: c.caseNumber, b: c.client !== "N/A" ? c.client : c.employee, c: c.status, d: c.hearing }));
    title = "Open Legal Cases";
  } else if (type === "cases-closed") {
    rows = cases.filter(c => c.status === "Closed").map(c => ({ a: c.caseNumber, b: c.client !== "N/A" ? c.client : c.employee, c: c.status, d: c.hearing }));
    title = "Closed Legal Cases";
  } else if (type === "policies") {
    rows = legalDocs.filter(d => d.category === "Policies").map(d => ({ a: d.name, b: d.category, c: d.status, d: d.issue }));
    title = "Policies";
  }

  rows = rows.filter(r =>
    reportTextMatch([r.a, r.b, r.c, r.d], search) &&
    reportDateMatch(r.d, dateFrom, dateTo)
  );

  titleEl.textContent = title + ` (${rows.length} record${rows.length === 1 ? '' : 's'})`;
  tbody.innerHTML = "";
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No records found.</td></tr>`;
    return;
  }
  rows.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.a}</td>
      <td>${r.b}</td>
      <td>${r.c}</td>
      <td>${r.d}</td>
    `;
    tbody.appendChild(tr);
  });
};

window.clearLegalReportFilters = function() {
  document.getElementById("legalReportSearch").value = "";
  document.getElementById("legalReportDateFrom").value = "";
  document.getElementById("legalReportDateTo").value = "";
  generateLegalReport();
};

window.generateDocumentReport = function() {
  const type = document.getElementById("documentReportType").value;
  const search = document.getElementById("documentReportSearch").value.trim();
  const dateFrom = document.getElementById("documentReportDateFrom").value;
  const dateTo = document.getElementById("documentReportDateTo").value;
  const titleEl = document.getElementById("documentReportTitle");
  const tbody = document.getElementById("tbl-document-report-table");

  if (!type) {
    titleEl.textContent = "Select a report above";
    tbody.innerHTML = "";
    return;
  }

  const docsAdmin = (JSON.parse(localStorage.getItem("fa_documents")) || []).map(d => ({ ...d, source: "Document Management" }));
  const docsHr = (JSON.parse(localStorage.getItem("fa_documents_hr")) || []).map(d => ({ ...d, source: "HR Document Section" }));
  const today = new Date();
  let rows = [];
  let title = "";

  if (type === "all") {
    rows = [...docsAdmin, ...docsHr];
    title = "All Documents";
  } else if (type === "admin") {
    rows = docsAdmin;
    title = "Admin Documents";
  } else if (type === "hr") {
    rows = docsHr;
    title = "HR Documents";
  } else if (type === "recent") {
    rows = [...docsAdmin, ...docsHr].filter(d => Math.ceil((today - new Date(d.date)) / (1000 * 60 * 60 * 24)) <= 30);
    title = "Recently Added Documents (30 Days)";
  } else if (type === "bycategory") {
    rows = [...docsAdmin, ...docsHr].sort((a, b) => a.category.localeCompare(b.category));
    title = "Documents by Type";
  }

  rows = rows.filter(d =>
    reportTextMatch([d.name, d.category, d.source], search) &&
    reportDateMatch(d.date, dateFrom, dateTo)
  );

  titleEl.textContent = title + ` (${rows.length} record${rows.length === 1 ? '' : 's'})`;
  tbody.innerHTML = "";
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No records found.</td></tr>`;
    return;
  }
  rows.forEach(d => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${d.name}</td>
      <td>${d.category}</td>
      <td>${d.source}</td>
      <td>${d.date}</td>
    `;
    tbody.appendChild(tr);
  });
};

window.clearDocumentReportFilters = function() {
  document.getElementById("documentReportSearch").value = "";
  document.getElementById("documentReportDateFrom").value = "";
  document.getElementById("documentReportDateTo").value = "";
  generateDocumentReport();
};

window.generateFacilityReport = function() {
  const type = document.getElementById("facilityReportType").value;
  const search = document.getElementById("facilityReportSearch").value.trim();
  const dateFrom = document.getElementById("facilityReportDateFrom").value;
  const dateTo = document.getElementById("facilityReportDateTo").value;
  const titleEl = document.getElementById("facilityReportTitle");
  const tbody = document.getElementById("tbl-facility-report-table");

  if (!type) {
    titleEl.textContent = "Select a report above";
    tbody.innerHTML = "";
    return;
  }

  const reservations = JSON.parse(localStorage.getItem("fa_reservations")) || [];
  const maintenance = JSON.parse(localStorage.getItem("fa_maintenance")) || [];
  const today = todayStr();
  let rows = [];
  let title = "";

  if (type === "today") {
    rows = reservations.filter(r => r.date === today).map(r => ({ a: r.facility, b: r.applicant, c: `${r.date} @ ${r.time}`, d: r.status, date: r.date }));
    title = "Today's Reservations";
  } else if (type === "upcoming") {
    rows = reservations.filter(r => r.date > today).sort((a, b) => a.date.localeCompare(b.date)).map(r => ({ a: r.facility, b: r.applicant, c: `${r.date} @ ${r.time}`, d: r.status, date: r.date }));
    title = "Upcoming Reservations";
  } else if (type === "pending") {
    rows = reservations.filter(r => r.status === "Pending").map(r => ({ a: r.facility, b: r.applicant, c: `${r.date} @ ${r.time}`, d: r.status, date: r.date }));
    title = "Pending Requests";
  } else if (type === "maintenance") {
    rows = maintenance.map(m => ({ a: m.facility, b: "—", c: formatDisplayDate(m.date), d: m.status, date: m.date }));
    title = "Maintenance Schedule";
  } else if (type === "utilization") {
    const counts = {};
    reservations.forEach(r => { counts[r.facility] = (counts[r.facility] || 0) + 1; });
    rows = FACILITIES.map(f => ({ a: f, b: `${counts[f] || 0} reservation${(counts[f] || 0) === 1 ? '' : 's'}`, c: "—", d: "—", date: "" }));
    title = "Facility Utilization";
  } else if (type === "history") {
    rows = [...reservations].sort((a, b) => b.date.localeCompare(a.date)).map(r => ({ a: r.facility, b: r.applicant, c: `${r.date} @ ${r.time}`, d: r.status, date: r.date }));
    title = "Full Reservation History";
  }

  rows = rows.filter(r =>
    reportTextMatch([r.a, r.b, r.c, r.d], search) &&
    reportDateMatch(r.date, dateFrom, dateTo)
  );

  titleEl.textContent = title + ` (${rows.length} record${rows.length === 1 ? '' : 's'})`;
  tbody.innerHTML = "";
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No records found.</td></tr>`;
    return;
  }
  rows.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${r.a}</strong></td>
      <td>${r.b}</td>
      <td>${r.c}</td>
      <td>${r.d}</td>
    `;
    tbody.appendChild(tr);
  });
};

window.clearFacilityReportFilters = function() {
  document.getElementById("facilityReportSearch").value = "";
  document.getElementById("facilityReportDateFrom").value = "";
  document.getElementById("facilityReportDateTo").value = "";
  generateFacilityReport();
};

// ============================================================
// EXPORT / PRINT HELPERS (used by Visitor + Contract Reports)
// ============================================================

window.exportTableAsExcel = function(tableId, filename) {
  const table = document.getElementById(tableId);
  if (!table || typeof XLSX === 'undefined') {
    alert('Excel export is unavailable right now — please try again.');
    return;
  }
  const wb = XLSX.utils.table_to_book(table);
  XLSX.writeFile(wb, filename + '.xlsx');
};

window.printTable = function(tableId, title) {
  const table = document.getElementById(tableId);
  if (!table) return;
  const w = window.open('', '_blank');
  w.document.write(`<html><head><title>${title}</title><style>
    body { font-family: sans-serif; padding: 24px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ccc; padding: 8px 12px; text-align: left; font-size: 13px; }
    th { background: #f1f3f9; }
  </style></head><body><h2>${title}</h2>${table.outerHTML}</body></html>`);
  w.document.close();
  w.print();
};

// ============================================================
// LEGAL MANAGEMENT MODULE
// ============================================================

function bindLegalPanels() {
  const searchInput = document.getElementById("legalDocSearch");
  if (searchInput) searchInput.addEventListener("input", renderLegalDocuments);
  const categorySelect = document.getElementById("legalDocCategory");
  if (categorySelect) categorySelect.addEventListener("change", renderLegalDocuments);

  const uploadBtn = document.getElementById("uploadLegalDocBtn");
  if (uploadBtn) {
    uploadBtn.addEventListener("click", () => {
      const name = prompt("Enter the new legal document name:");
      if (!name) return;
      let docs = JSON.parse(localStorage.getItem("fa_legal_documents")) || [];
      docs.push({
        name, category: "Agreements", status: "Active",
        number: "DOC-" + Math.floor(1000 + Math.random() * 9000),
        issue: todayStr(), expiry: "—", uploader: currentRole === "admin" ? "Admin Workspace" : "HR Workspace"
      });
      localStorage.setItem("fa_legal_documents", JSON.stringify(docs));
      renderLegalDocuments();
    });
  }
}

function renderLegalDocuments() {
  const tbody = document.getElementById("tbl-legal-documents");
  if (!tbody) return;
  const docs = JSON.parse(localStorage.getItem("fa_legal_documents")) || [];
  const searchVal = (document.getElementById("legalDocSearch")?.value || "").toLowerCase();
  const categoryVal = document.getElementById("legalDocCategory")?.value || "";

  const filtered = docs
    .filter(d => d.name.toLowerCase().includes(searchVal))
    .filter(d => !categoryVal || d.category === categoryVal);

  tableRefreshFns["tbl-legal-documents"] = renderLegalDocuments;
  tbody.innerHTML = "";
  const { start } = getTablePageInfo("tbl-legal-documents", filtered.length);
  filtered
    .slice(start, start + TABLE_PAGE_SIZE)
    .forEach((item) => {
      const realIndex = docs.indexOf(item);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${item.name}</strong></td>
        <td>${item.category}</td>
        <td><span class="badge-status ${item.status.toLowerCase()}">${item.status}</span></td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="viewLegalDocument(${realIndex})">View</button>
          <button class="btn btn-secondary btn-sm" onclick="alert('Downloading document...')">Download</button>
          <button class="btn btn-danger btn-sm" onclick="archiveLegalDocument(${realIndex})">Archive</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  renderTablePager("tbl-legal-documents", filtered.length);
}

window.viewLegalDocument = function(index) {
  const docs = JSON.parse(localStorage.getItem("fa_legal_documents")) || [];
  const item = docs[index];
  if (!item) return;
  document.getElementById("legalDocModalTitle").textContent = item.name;
  document.getElementById("modalDocNumber").textContent = item.number;
  document.getElementById("modalDocIssue").textContent = item.issue;
  document.getElementById("modalDocExpiry").textContent = item.expiry;
  document.getElementById("modalDocUploader").textContent = item.uploader;
  document.getElementById("modalDocStatus").textContent = item.status;
  document.getElementById("modalArchiveBtn").setAttribute("data-index", index);
  document.getElementById("legalDocModal").classList.add("show");
};

window.archiveLegalDocument = function(index) {
  let docs = JSON.parse(localStorage.getItem("fa_legal_documents")) || [];
  if (!docs[index]) return;
  docs[index].status = "Archived";
  localStorage.setItem("fa_legal_documents", JSON.stringify(docs));
  renderLegalDocuments();
};

function renderPermits() {
  const tbody = document.getElementById("tbl-permits");
  if (!tbody) return;
  const permits = JSON.parse(localStorage.getItem("fa_permits")) || [];
  const today = new Date();
  tbody.innerHTML = "";

  let expiringSoon = [];
  let expiredN = 0, expiringN = 0, activeN = 0;

  permits.forEach((item) => {
    const expiryDate = new Date(item.expires);
    const daysRemaining = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
    if (daysRemaining <= 30) expiringSoon.push(item);
    if (daysRemaining < 0) expiredN++;
    else if (daysRemaining <= 30) expiringN++;
    else activeN++;
  });

  tableRefreshFns["tbl-permits"] = renderPermits;

  const search = (document.getElementById("permitsSearch")?.value || "").toLowerCase();
  const statusFilter = document.getElementById("permitsStatusFilter")?.value || "";
  const filtered = permits
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => !search || item.permit.toLowerCase().includes(search))
    .filter(({ item }) => !statusFilter || item.status === statusFilter);

  const { start } = getTablePageInfo("tbl-permits", filtered.length);
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">No permits match your search.</td></tr>`;
    renderTablePager("tbl-permits", 0);
  } else {
    filtered.slice(start, start + TABLE_PAGE_SIZE).forEach(({ item, idx }) => {
      const expiryDate = new Date(item.expires);
      const daysRemaining = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${item.permit}</strong></td>
        <td><span class="badge-status ${item.status.toLowerCase()}">${item.status}</span></td>
        <td>${formatDisplayDate(item.expires)}</td>
        <td>${daysRemaining} days</td>
        <td>
          <button class="btn btn-secondary btn-sm" onclick="alert('Opening permit record for ${item.permit}...')">View</button>
          <button class="btn btn-primary btn-sm" onclick="renewPermit(${idx})">Renew</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    renderTablePager("tbl-permits", filtered.length);
  }

  const banner = document.getElementById("permit-alert-banner");
  if (banner) {
    if (expiringSoon.length > 0) {
      banner.classList.add("show");
      banner.innerHTML = expiringSoon.map(p => {
        const d = Math.ceil((new Date(p.expires) - today) / (1000 * 60 * 60 * 24));
        return `⚠ ${p.permit} expires in ${d} days.`;
      }).join("<br>");
    } else {
      banner.classList.remove("show");
    }
  }

  renderDonutChart("donut-permits", "donut-permits-legend", "donut-permits-center", [
    { label: "Active", value: activeN, color: "var(--success)" },
    { label: "Expiring Soon", value: expiringN, color: "var(--warning)" },
    { label: "Expired", value: expiredN, color: "var(--danger)" }
  ], `<div class="donut-center-value">${permits.length}</div><div class="donut-center-label">Permits</div>`);
  renderBarChart("bar-permits", [
    { label: "Active", value: activeN, color: "var(--success)" },
    { label: "Expiring Soon", value: expiringN, color: "var(--warning)" },
    { label: "Expired", value: expiredN, color: "var(--danger)" }
  ]);
}

window.renewPermit = function(index) {
  let permits = JSON.parse(localStorage.getItem("fa_permits")) || [];
  const item = permits[index];
  if (!item) return;
  const newDate = new Date(item.expires);
  newDate.setFullYear(newDate.getFullYear() + 1);
  item.expires = newDate.toISOString().split('T')[0];
  item.status = "Active";
  localStorage.setItem("fa_permits", JSON.stringify(permits));
  renderPermits();
};

function renderLegalCases() {
  const tbody = document.getElementById("tbl-legal-cases");
  if (!tbody) return;
  const cases = JSON.parse(localStorage.getItem("fa_legal_cases")) || [];
  tbody.innerHTML = "";

  const mediationN = cases.filter(c => c.status === "In Mediation").length;
  const reviewN = cases.filter(c => c.status === "Under Review").length;
  const hearingN = cases.filter(c => c.status === "Hearing Scheduled").length;
  const settlementN = cases.filter(c => c.status === "Settlement Drafted").length;

  renderDonutChart("donut-legal-cases", "donut-legal-cases-legend", "donut-legal-cases-center", [
    { label: "In Mediation", value: mediationN, color: "var(--warning)" },
    { label: "Under Review", value: reviewN, color: "var(--info)" },
    { label: "Hearing Scheduled", value: hearingN, color: "var(--danger)" },
    { label: "Settlement Drafted", value: settlementN, color: "var(--success)" }
  ], `<div class="donut-center-value">${cases.length}</div><div class="donut-center-label">Cases</div>`);

  renderBarChart("bar-legal-cases", [
    { label: "In Mediation", value: mediationN, color: "var(--warning)" },
    { label: "Under Review", value: reviewN, color: "var(--info)" },
    { label: "Hearing Scheduled", value: hearingN, color: "var(--danger)" },
    { label: "Settlement Drafted", value: settlementN, color: "var(--success)" }
  ]);

  tableRefreshFns["tbl-legal-cases"] = renderLegalCases;

  const search = (document.getElementById("legalCasesSearch")?.value || "").toLowerCase();
  const statusFilter = document.getElementById("legalCasesStatusFilter")?.value || "";
  const filtered = cases
    .filter(c => !search || `${c.caseNumber} ${c.employee} ${c.client} ${c.issue}`.toLowerCase().includes(search))
    .filter(c => !statusFilter || c.status === statusFilter);

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted);">No legal cases match your search.</td></tr>`;
    renderTablePager("tbl-legal-cases", 0);
    return;
  }

  const { start } = getTablePageInfo("tbl-legal-cases", filtered.length);
  filtered.slice(start, start + TABLE_PAGE_SIZE).forEach((item) => {
    const tr = document.createElement("tr");
    tr.style.cursor = "pointer";
    const statusClass = (item.status || "").toLowerCase().replace(/\s+/g, '-');
    tr.innerHTML = `
      <td><strong>${item.caseNumber}</strong></td>
      <td>${item.employee}</td>
      <td>${item.client}</td>
      <td>${item.issue}</td>
      <td><span class="badge-status ${statusClass}">${item.status}</span></td>
      <td>${item.lawyer}</td>
      <td>${item.hearing}</td>
    `;
    tr.addEventListener("click", () => {
      document.getElementById("legalCaseModal").classList.add("show");
    });
    tbody.appendChild(tr);
  });
  renderTablePager("tbl-legal-cases", filtered.length);
}

function renderPolicies() {
  const grid = document.getElementById("grid-policies");
  if (!grid) return;
  const policies = [
    "Employee Handbook", "Code of Conduct", "Recruitment Policy",
    "Leave Policy", "Health & Safety Policy", "Data Privacy Policy"
  ];
  grid.innerHTML = "";
  policies.forEach(name => {
    const card = document.createElement("div");
    card.className = "file-card";
    card.innerHTML = `
      <div>
        <div class="file-title">📘 ${name}</div>
        <div class="file-date">Company Policy Document</div>
      </div>
      <div class="file-actions">
        <button class="btn btn-secondary btn-sm" onclick="alert('Opening ${name}...')">View</button>
        <button class="btn btn-secondary btn-sm" onclick="alert('Downloading ${name}...')">Download</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function renderComplianceChecklist(containerId, searchId, uploadBtnId, filterId) {
  containerId = containerId || "compliance-checklist";
  searchId = searchId || "complianceEmployeeSearch";
  uploadBtnId = uploadBtnId || "uploadProofBtn";

  const container = document.getElementById(containerId);
  if (!container) return;
  const employees = JSON.parse(localStorage.getItem("fa_compliance_checklist")) || [];
  const searchVal = (document.getElementById(searchId)?.value || "").toLowerCase();
  const filterVal = filterId ? (document.getElementById(filterId)?.value || "") : "";

  const filtered = employees
    .filter(e => e.name.toLowerCase().includes(searchVal))
    .filter(e => {
      if (!filterVal) return true;
      const completed = e.checklist.filter(c => c.done).length;
      const isComplete = completed === e.checklist.length;
      return filterVal === "complete" ? isComplete : !isComplete;
    });

  tableRefreshFns[containerId] = () => renderComplianceChecklist(containerId, searchId, uploadBtnId, filterId);
  const { start } = getTablePageInfo(containerId, filtered.length);
  const pageItems = filtered.slice(start, start + TABLE_PAGE_SIZE);

  container.innerHTML = "";

  if (filtered.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); font-size: 13px;">No employees found.</p>`;
  } else {
    pageItems.forEach(emp => {
      const total = emp.checklist.length;
      const completed = emp.checklist.filter(c => c.done).length;

      // Three-tier status: fully compliant (green), partially compliant /
      // pending (yellow), non-compliant (red) — mirrors the breakdown
      // already used in the Compliance donut/bar charts.
      let statusClass, statusLabel;
      if (completed === total) {
        statusClass = "approved";
        statusLabel = "Compliant";
      } else if (completed === 0) {
        statusClass = "rejected";
        statusLabel = "Non-Compliant";
      } else {
        statusClass = "pending";
        statusLabel = "Pending";
      }

      const card = document.createElement("div");
      card.className = "employee-checklist-card";
      card.innerHTML = `
        <div class="employee-checklist-header">
          <div>
            <div class="employee-checklist-name">${emp.name}</div>
            <div class="employee-checklist-dept">${emp.department || "—"}</div>
          </div>
          <span class="badge-status ${statusClass}">${statusLabel} · ${completed}/${total}</span>
        </div>
        <div class="checklist-grid">
          ${emp.checklist.map(c => `
            <div class="checklist-item">
              <span>${c.item}</span>
              <span class="check-mark ${c.done ? "check-compliant" : "check-pending"}">${c.done ? "✓ Compliant" : "— Pending"}</span>
            </div>
          `).join("")}
        </div>
      `;
      container.appendChild(card);
    });
  }

  renderTablePager(containerId, filtered.length);

  if (!document.getElementById(uploadBtnId)) {
    const btn = document.createElement("button");
    btn.id = uploadBtnId;
    btn.className = "btn btn-secondary";
    btn.style.marginTop = "16px";
    btn.textContent = "Upload Proof of Compliance";
    btn.onclick = () => alert("Proof of compliance uploaded for review.");
    container.parentElement.appendChild(btn);
  }

  // Keep the overall compliance-rate donut (Records & Compliance page) in sync
  // whichever checklist instance triggered the render.
  renderComplianceRateDonut(employees);
}

// ============================================================
// DONUT CHART HELPER (reused across dashboard modules)
// ============================================================
function renderDonutChart(svgId, legendId, centerId, segments, centerHtml) {
  const svg = document.getElementById(svgId);
  if (!svg) return;
  const legend = document.getElementById(legendId);
  const centerEl = centerId ? document.getElementById(centerId) : null;

  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const cx = 60, cy = 60;

  let markup = `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="var(--border-color)" stroke-width="14"></circle>`;
  let offset = 0;

  segments.forEach(seg => {
    if (!seg.value || seg.value <= 0 || total <= 0) return;
    const fraction = seg.value / total;
    const dash = fraction * circumference;
    const gap = circumference - dash;
    markup += `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${seg.color}" stroke-width="14" stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"></circle>`;
    offset += dash;
  });

  svg.innerHTML = markup;

  if (centerEl) {
    centerEl.innerHTML = centerHtml || `<div class="donut-center-value">${total}</div><div class="donut-center-label">Total</div>`;
  }

  if (legend) {
    legend.innerHTML = segments.map(seg => {
      const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
      return `
      <li class="donut-legend-item">
        <span class="donut-legend-dot" style="background:${seg.color};"></span>
        <span class="donut-legend-text">${seg.label}</span>
        <span class="donut-legend-value">${seg.value} <span class="donut-legend-pct">(${pct}%)</span></span>
      </li>
    `;
    }).join("");
  }
}

// GENERIC HORIZONTAL BAR CHART RENDERER (used alongside donut charts on dashboards)
function renderBarChart(containerId, bars) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const total = bars.reduce((sum, b) => sum + b.value, 0);
  const max = bars.reduce((m, b) => Math.max(m, b.value), 0) || 1;

  container.innerHTML = bars.map(b => {
    const pct = total > 0 ? Math.round((b.value / total) * 100) : 0;
    const widthPct = max > 0 ? Math.round((b.value / max) * 100) : 0;
    return `
      <div class="bar-chart-row">
        <div class="bar-chart-label-row">
          <span class="bar-chart-label">${b.label}</span>
          <span class="bar-chart-value">${b.value} <span class="bar-chart-pct">(${pct}%)</span></span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${widthPct}%; background:${b.color};"></div>
        </div>
      </div>
    `;
  }).join("");
}

// LINE GRAPH — DASHBOARD OVERVIEW MONTHLY ACTIVITY TREND
function renderTrendLineChart(svgId, legendId, points, series) {
  const svg = document.getElementById(svgId);
  if (!svg) return;

  const width = 560, height = 220;
  const padL = 34, padR = 16, padT = 16, padB = 28;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  let maxVal = 0;
  series.forEach(s => points.forEach(p => { maxVal = Math.max(maxVal, p[s.key] || 0); }));
  maxVal = Math.ceil((maxVal || 1) * 1.15 / 5) * 5 || 5;

  const stepX = points.length > 1 ? chartW / (points.length - 1) : chartW;
  const xFor = i => padL + i * stepX;
  const yFor = v => padT + chartH - (v / maxVal) * chartH;

  let markup = "";

  // Horizontal gridlines + y-axis labels
  const gridLines = 4;
  for (let g = 0; g <= gridLines; g++) {
    const val = Math.round((maxVal / gridLines) * g);
    const y = yFor(val);
    markup += `<line class="grid-line" x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}"></line>`;
    markup += `<text class="axis-label" x="${padL - 8}" y="${y + 3}" text-anchor="end">${val}</text>`;
  }

  // X-axis month labels
  points.forEach((p, i) => {
    markup += `<text class="axis-label" x="${xFor(i)}" y="${height - 6}" text-anchor="middle">${p.month}</text>`;
  });

  // One line + filled area per series
  series.forEach(s => {
    const coords = points.map((p, i) => [xFor(i), yFor(p[s.key] || 0)]);
    const linePath = coords.map((c, i) => (i === 0 ? "M" : "L") + c[0].toFixed(1) + " " + c[1].toFixed(1)).join(" ");
    const areaPath = `${linePath} L ${coords[coords.length - 1][0].toFixed(1)} ${(padT + chartH).toFixed(1)} L ${coords[0][0].toFixed(1)} ${(padT + chartH).toFixed(1)} Z`;
    markup += `<path class="chart-area" d="${areaPath}" fill="${s.color}"></path>`;
    markup += `<path class="chart-line" d="${linePath}" stroke="${s.color}"></path>`;
    coords.forEach(c => {
      markup += `<circle class="chart-dot" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3.5" fill="${s.color}"></circle>`;
    });
  });

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = markup;

  const legend = document.getElementById(legendId);
  if (legend) {
    legend.innerHTML = series.map(s => `
      <span class="line-chart-legend-item">
        <span class="line-chart-legend-dot" style="background:${s.color};"></span>${s.label}
      </span>
    `).join("");
  }
}

// HISTOGRAM — VERTICAL FREQUENCY DISTRIBUTION BAR CHART
function renderHistogramChart(svgId, bars) {
  const svg = document.getElementById(svgId);
  if (!svg) return;

  const width = 560, height = 220;
  const padL = 30, padR = 16, padT = 20, padB = 34;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const max = bars.reduce((m, b) => Math.max(m, b.value), 0) || 1;
  const gap = 14;
  const barW = bars.length > 0 ? (chartW - gap * (bars.length - 1)) / bars.length : chartW;

  let markup = "";
  const gridLines = 4;
  for (let g = 0; g <= gridLines; g++) {
    const y = padT + chartH - (chartH / gridLines) * g;
    markup += `<line class="grid-line" x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}"></line>`;
  }

  bars.forEach((b, i) => {
    const x = padL + i * (barW + gap);
    const barH = (b.value / max) * chartH;
    const y = padT + chartH - barH;
    markup += `<rect class="hist-bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="${b.color}"></rect>`;
    markup += `<text class="hist-value-label" x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}">${b.value}</text>`;
    markup += `<text class="hist-axis-label" x="${(x + barW / 2).toFixed(1)}" y="${height - 10}">${b.label}</text>`;
  });

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.innerHTML = markup;
}

function renderDashboardOverviewCharts() {
// Dashboard charts are intentionally empty. This does not clear any stored/module data.
  const line = document.getElementById("line-chart-overview");
  const legend = document.getElementById("line-chart-overview-legend");
  const histogram = document.getElementById("histogram-overview");
  if (line) line.innerHTML = "";
  if (legend) legend.innerHTML = "";
  if (histogram) histogram.innerHTML = "";
}
function renderComplianceRateDonut(employees, svgId, legendId, centerId, barId) {
  svgId = svgId || "donut-compliance-rate";
  legendId = legendId || "donut-compliance-rate-legend";
  centerId = centerId || "donut-compliance-rate-center";
  barId = barId || "bar-compliance-rate";
  if (!document.getElementById(svgId)) return;
  employees = employees || JSON.parse(localStorage.getItem("fa_compliance_checklist")) || [];

  let full = 0, partial = 0, none = 0;
  employees.forEach(emp => {
    const total = emp.checklist.length;
    const done = emp.checklist.filter(c => c.done).length;
    if (done === total) full++;
    else if (done === 0) none++;
    else partial++;
  });

  const rate = employees.length ? Math.round((full / employees.length) * 100) : 0;

  renderDonutChart(svgId, legendId, centerId, [
    { label: "Fully Compliant", value: full, color: "var(--success)" },
    { label: "Partially Compliant", value: partial, color: "var(--warning)" },
    { label: "Non-Compliant", value: none, color: "var(--danger)" }
  ], `<div class="donut-center-value">${rate}%</div><div class="donut-center-label">Compliant</div>`);
  renderBarChart(barId, [
    { label: "Fully Compliant", value: full, color: "var(--success)" },
    { label: "Partially Compliant", value: partial, color: "var(--warning)" },
    { label: "Non-Compliant", value: none, color: "var(--danger)" }
  ]);
}

// ============================================================
// DASHBOARD OVERVIEW — CONSOLIDATED SUMMARIES
// (Document Management, HR Document Section, Records & Compliance —
//  all surfaced directly on the single Dashboard Overview page)
// ============================================================
const DASHBOARD_CHART_COLORS = ["var(--primary)", "var(--success)", "var(--warning)", "#6f42c1", "#e74a3b", "#20c9a6", "#fd7e14"];

function buildCategorySegments(items) {
  const counts = {};
  items.forEach(d => {
    const cat = d.category || "Uncategorized";
    counts[cat] = (counts[cat] || 0) + 1;
  });
  return Object.keys(counts).map((cat, i) => ({
    label: cat, value: counts[cat], color: DASHBOARD_CHART_COLORS[i % DASHBOARD_CHART_COLORS.length]
  }));
}

function renderDocumentDashboard(docs) {
// Dashboard Document Management snapshot is intentionally empty/zeroed.
  ["doc-stat-total", "doc-stat-categories", "doc-stat-month"].forEach(id => setText(id, 0));
  setText("doc-stat-latest", "—");
  ["donut-documents", "bar-documents", "donut-documents-legend", "donut-documents-center", "doc-recent-list"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
}
function renderDocumentDashboardHr(docsHr) {
// HR Dashboard document snapshot is intentionally empty/zeroed.
  ["dochr-stat-total", "dochr-stat-categories", "dochr-stat-month"].forEach(id => setText(id, 0));
  setText("dochr-stat-latest", "—");
  ["donut-documents-hr", "bar-documents-hr", "donut-documents-hr-legend", "donut-documents-hr-center", "dochr-recent-list"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
}
function renderComplianceOverviewHome() {
// Dashboard Records & Compliance snapshot is intentionally empty/zeroed.
  setText("compliance-stat-records", 0);
  setText("compliance-stat-complaints", 0);
  setText("compliance-home-flags", "0 Flags");
  setText("compliance-stat-rate", "0%");
  ["donut-compliance-home", "donut-compliance-home-legend", "donut-compliance-home-center", "bar-compliance-home", "dashboard-records-list"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "";
  });
}
function renderLegalActivity() {
  const list = document.getElementById("legal-activity-list");
  if (!list) return;
  const activities = JSON.parse(localStorage.getItem("fa_legal_activity")) || [];
  list.innerHTML = "";
  activities.forEach(a => {
    const li = document.createElement("li");
    li.textContent = a;
    list.appendChild(li);
  });
}

function renderLegalExpirations() {
  const list = document.getElementById("legal-expiration-list");
  if (!list) return;
  const permits = JSON.parse(localStorage.getItem("fa_permits")) || [];
  list.innerHTML = "";
  permits
    .slice()
    .sort((a, b) => new Date(a.expires) - new Date(b.expires))
    .slice(0, 3)
    .forEach(p => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${p.permit}</span><span>${formatDisplayDate(p.expires)}</span>`;
      list.appendChild(li);
    });
}

function bindLegalModals() {
  document.getElementById("legalDocModalClose").addEventListener("click", () => {
    document.getElementById("legalDocModal").classList.remove("show");
  });
  document.getElementById("legalCaseModalClose").addEventListener("click", () => {
    document.getElementById("legalCaseModal").classList.remove("show");
  });
  document.getElementById("modalArchiveBtn").addEventListener("click", () => {
    const index = document.getElementById("modalArchiveBtn").getAttribute("data-index");
    if (index !== null) archiveLegalDocument(parseInt(index));
    document.getElementById("legalDocModal").classList.remove("show");
  });
  [document.getElementById("legalDocModal"), document.getElementById("legalCaseModal")].forEach(overlay => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.remove("show");
    });
  });
}

// ============================================================
// RECORDS & COMPLIANCE MODULE
// ============================================================

function renderComplianceFiles(docs, docsHr) {
  const tbody = document.getElementById("tbl-compliance-files");
  if (!tbody) return;
  const legalDocs = JSON.parse(localStorage.getItem("fa_legal_documents")) || [];
  tbody.innerHTML = "";

  const combined = [
    ...docs.map(d => ({ name: d.name, source: "Document Management", date: d.date })),
    ...docsHr.map(d => ({ name: d.name, source: "HR Document Section", date: d.date })),
    ...legalDocs.map(d => ({ name: d.name, source: "Legal Management", date: d.issue }))
  ];

  const search = (document.getElementById("complianceFilesSearch")?.value || "").toLowerCase();
  const filtered = combined.filter(item => !search || `${item.name} ${item.source}`.toLowerCase().includes(search));

  tableRefreshFns["tbl-compliance-files"] = () => renderComplianceFiles(docs, docsHr);
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" style="text-align:center; color: var(--text-muted);">No records match your search.</td></tr>`;
    renderTablePager("tbl-compliance-files", 0);
  } else {
    const { start } = getTablePageInfo("tbl-compliance-files", filtered.length);
    filtered.slice(start, start + TABLE_PAGE_SIZE).forEach(item => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${item.name}</strong></td>
        <td>${item.source}</td>
        <td>${item.date}</td>
      `;
      tbody.appendChild(tr);
    });
    renderTablePager("tbl-compliance-files", filtered.length);
  }

  const flagsEl = document.getElementById("compliance-flags");
  if (flagsEl) flagsEl.textContent = "0 Flags";
}

function bindComplianceForms() {
  const form = document.getElementById("complaintForm");
  if (form) form.addEventListener("submit", handleComplaintSubmit);
}

function handleComplaintSubmit(e) {
  e.preventDefault();
  const name = document.getElementById("complaintName").value;
  const subject = document.getElementById("complaintSubject").value;
  const today = todayStr();

  let complaints = JSON.parse(localStorage.getItem("fa_complaints")) || [];
  complaints.push({ name, subject, date: today, status: "Open" });
  localStorage.setItem("fa_complaints", JSON.stringify(complaints));

  document.getElementById("complaintForm").reset();
  renderComplaints();
}

function renderComplaints() {
  const tbody = document.getElementById("tbl-complaints");
  if (!tbody) return;
  const complaints = JSON.parse(localStorage.getItem("fa_complaints")) || [];
  tbody.innerHTML = "";
  tableRefreshFns["tbl-complaints"] = renderComplaints;

  const search = (document.getElementById("complaintsSearch")?.value || "").toLowerCase();
  const statusFilter = document.getElementById("complaintsStatusFilter")?.value || "";
  const filtered = complaints
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => !search || `${item.name} ${item.subject}`.toLowerCase().includes(search))
    .filter(({ item }) => !statusFilter || item.status === statusFilter);

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">No complaints match your search.</td></tr>`;
    renderTablePager("tbl-complaints", 0);
    return;
  }

  const { start } = getTablePageInfo("tbl-complaints", filtered.length);
  filtered.slice(start, start + TABLE_PAGE_SIZE).forEach(({ item, idx }) => {
    const tr = document.createElement("tr");
    const actionHtml = item.status === "Open"
      ? `<button class="btn btn-success btn-sm" onclick="resolveComplaint(${idx})">Resolve</button>`
      : `<span style="color:var(--text-muted)">Resolved</span>`;
    tr.innerHTML = `
      <td><strong>${item.name}</strong></td>
      <td>${item.subject}</td>
      <td>${item.date}</td>
      <td><span class="badge-status ${item.status.toLowerCase()}">${item.status}</span></td>
      <td>${actionHtml}</td>
    `;
    tbody.appendChild(tr);
  });
  renderTablePager("tbl-complaints", filtered.length);
}

window.resolveComplaint = function(index) {
  let complaints = JSON.parse(localStorage.getItem("fa_complaints")) || [];
  if (!complaints[index]) return;
  complaints[index].status = "Closed";
  localStorage.setItem("fa_complaints", JSON.stringify(complaints));
  renderComplaints();
};