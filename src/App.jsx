import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import FacilityReservationModule from "./features/facility-reservation/FacilityReservationModule.jsx";
import VisitorManagementModule from "./features/visitor-management/VisitorManagementModule.jsx";
import ContractManagementModule from "./features/contract-management/ContractManagementModule.jsx";
import LegalManagementModule from "./features/legal-management/LegalManagementModule.jsx";
import DocumentManagementModule from "./features/document-management/DocumentManagementModule.jsx";
import HrDocumentManagementModule from "./features/document-management/HrDocumentManagementModule.jsx";
import RecordsComplianceModule from "./features/records-compliance/RecordsComplianceModule.jsx";
import ReportsModule from "./features/reports/ReportsModule.jsx";
import ProfileModule from "./features/profile/ProfileModule.jsx";
import FinanceModule from "./features/finance-management/FinanceModule.jsx";
import HrDashboardModule from "./features/hr-dashboard/HrDashboardModule.jsx";
import SettingsModule from "./features/settings/SettingsModule.jsx";
import FacilityAiReservationModule from "./features/facility-ai-reservation/FacilityAiReservationModule.jsx";
import UserManagementModule from "./features/user-management/UserManagementModule.jsx";

const ROLE_KEY = "fa_role";
const STAFF_KEY = "fa_staff_name";

function parseValue(value) {
  const text = value.trim();
  if (!text) return "";
  if ((text.startsWith("{") && text.endsWith("}")) || (text.startsWith("[") && text.endsWith("]"))) {
    try { return JSON.parse(text); } catch {}
  }
  if (text === "true") return true;
  if (text === "false") return false;
  if (text === "null") return null;
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
  return text;
}

function parseEmbeddedHtmlData() {
  const root = document.getElementById("fa-embedded-html-data");
  const stores = {};
  if (!root) return stores;

  root.querySelectorAll(":scope > .embedded-data-store").forEach((store) => {
    const key = store.dataset.store;
    const records = [...store.querySelectorAll(":scope > .embedded-record")].map((record) => {
      const item = {};
      record.querySelectorAll(":scope > p").forEach((p) => {
        const strong = p.querySelector("strong");
        if (!strong) return;
        const field = strong.textContent.replace(/:$/, "").trim();
        const value = p.textContent.slice(strong.textContent.length).trim();
        item[field] = parseValue(value);
      });
      return item;
    });
    stores[key] = records;
  });

  if (stores.fa_staff_name?.[0]?.name) stores.fa_staff_name = stores.fa_staff_name[0].name;
  window.__FA_RUNTIME_DATA__ = stores;
  window.__FA_RUNTIME_EVENTS__ ||= new EventTarget();
  return stores;
}

function emitRuntimeChange(key) {
  window.__FA_RUNTIME_EVENTS__?.dispatchEvent(new CustomEvent("change", { detail: { key } }));
}

export function getRuntimeList(key, fallback = []) {
  const data = window.__FA_RUNTIME_DATA__ || {};
  const value = data[key];
  return Array.isArray(value) ? value : fallback;
}

export function setRuntimeList(key, updater) {
  const data = window.__FA_RUNTIME_DATA__ || (window.__FA_RUNTIME_DATA__ = {});
  const previous = Array.isArray(data[key]) ? data[key] : [];
  const next = typeof updater === "function" ? updater(previous) : updater;
  data[key] = Array.isArray(next) ? next : [];
  emitRuntimeChange(key);
  return data[key];
}

export function getRuntimeValue(key, fallback = "") {
  return window.__FA_RUNTIME_DATA__?.[key] ?? fallback;
}

export function setRuntimeValue(key, value) {
  window.__FA_RUNTIME_DATA__ ||= {};
  window.__FA_RUNTIME_DATA__[key] = value;
  emitRuntimeChange(key);
}

function applyRoleVisibility(role) {
  document.querySelectorAll("[data-role]").forEach((node) => {
    const roles = (node.dataset.role || "").split(/\s+/).filter(Boolean);
    node.style.display = roles.includes(role) ? "" : "none";
  });
}

function showPage(target, subtab) {
  document.querySelectorAll(".page-view").forEach((page) => page.classList.remove("active-view"));
  const page = document.getElementById(`page-${target}`);
  if (!page) return;
  page.classList.add("active-view");

  document.querySelectorAll(".menu-item, .submenu-item").forEach((item) => item.classList.remove("active"));
  const selector = subtab
    ? `.submenu-item[data-target="${target}"][data-subtab="${subtab}"]`
    : `.menu-item[data-target="${target}"]`;
  document.querySelector(selector)?.classList.add("active");

  if (subtab) {
    document.querySelectorAll(`#page-${target} .subtab-view`).forEach((view) => view.classList.remove("active-subtab"));
    document.getElementById(subtab)?.classList.add("active-subtab");
  }
}

function updateIdentity(role) {
  const names = { admin: "Admin Workspace", hr: "HR Workspace", maintenance_staff: "Maintenance Workspace" };
  const initials = { admin: "AD", hr: "HR", maintenance_staff: "MS" };
  const title = names[role] || "Workspace";
  const avatar = initials[role] || "US";
  document.getElementById("navUserName")?.replaceChildren(document.createTextNode(title));
  document.getElementById("navAvatar")?.replaceChildren(document.createTextNode(avatar));
  document.getElementById("profileAvatar")?.replaceChildren(document.createTextNode(avatar));
}

function mountModule(containerId, Component) {
  const container = document.getElementById(containerId);
  if (!container) return () => {};
  const root = createRoot(container);
  root.render(<Component />);
  return () => root.unmount();
}

export default function App() {
  const [html, setHtml] = useState(null);

  useEffect(() => {
    // The embedded records live directly in index.html. Parse them from the
    // real document before mounting the fetched UI fragment.
    parseEmbeddedHtmlData();
    fetch("/app-shell.html")
      .then((res) => res.text())
      .then(setHtml)
      .catch((err) => console.error("Unable to load HTML workspace:", err));
  }, []);

  useEffect(() => {
    if (html === null) return undefined;

    const loginScreen = document.getElementById("loginScreen");
    const appShell = document.getElementById("appShell");
    const form = document.getElementById("loginForm");
    const error = document.getElementById("loginError");
    let selectedRole = "admin";

    const roleTabs = [...document.querySelectorAll("[data-login-role]")];
    const selectRole = (role) => {
      selectedRole = role;
      roleTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.loginRole === role));
      if (error) error.style.display = "none";
    };
    roleTabs.forEach((tab) => tab.addEventListener("click", () => selectRole(tab.dataset.loginRole)));

    const login = (event) => {
      event.preventDefault();

      // Frontend role-preview mode: no demo credentials and no stored
      // accounts are used. The selected role only controls which UI the
      // reviewer sees. The backend developer can replace this handler with
      // the real authentication API without changing the UI.
      setRuntimeValue(ROLE_KEY, selectedRole);
      setRuntimeValue(STAFF_KEY, "");
      updateIdentity(selectedRole);
      applyRoleVisibility(selectedRole);
      if (error) error.style.display = "none";
      loginScreen.style.display = "none";
      appShell.style.display = "flex";
      showPage("home");
    };

    form?.addEventListener("submit", login);

    const clickHandler = (event) => {
      const dropdown = event.target.closest(".dropdown-toggle");
      if (dropdown) {
        const wrapper = dropdown.closest(".menu-dropdown");
        if (wrapper) {
          const willOpen = !wrapper.classList.contains("open");
          // Close sibling dropdowns so the sidebar behaves like the original UI.
          document.querySelectorAll(".menu-dropdown.open").forEach((other) => {
            if (other !== wrapper) other.classList.remove("open");
          });
          wrapper.classList.toggle("open", willOpen);
        }
        return;
      }
      const moduleTab = event.target.closest(".module-tab");
      if (moduleTab) {
        const role = getRuntimeValue(ROLE_KEY, "");
        const allowed = (moduleTab.dataset.role || "").split(/\s+/).filter(Boolean);
        if (allowed.length && !allowed.includes(role)) return;
        const module = moduleTab.dataset.module;
        document.querySelectorAll(".module-tab").forEach((tab) => tab.classList.remove("active"));
        moduleTab.classList.add("active");
        document.querySelectorAll(".module-panel").forEach((panel) => {
          panel.classList.toggle("active", panel.dataset.modulePanel === module);
        });
        return;
      }

      const item = event.target.closest(".menu-item, .submenu-item");
      if (!item || item.id === "logoutBtn") return;
      const role = getRuntimeValue(ROLE_KEY, "");
      const allowed = (item.dataset.role || "").split(/\s+/).filter(Boolean);
      if (allowed.length && !allowed.includes(role)) return;
      showPage(item.dataset.target, item.dataset.subtab);
    };

    const logout = () => {
      setRuntimeValue(ROLE_KEY, "");
      setRuntimeValue(STAFF_KEY, "");
      appShell.style.display = "none";
      loginScreen.style.display = "";
      document.getElementById("loginUsername").value = "";
      document.getElementById("loginPassword").value = "";
      selectRole("admin");
    };

    document.addEventListener("click", clickHandler);
    document.getElementById("logoutBtn")?.addEventListener("click", logout);

    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebar = document.getElementById("sidebar");
    const toggleSidebar = () => sidebar?.classList.toggle("collapsed");
    sidebarToggle?.addEventListener("click", toggleSidebar);

    const notificationsBell = document.getElementById("notificationsBell");
    const notificationsModal = document.getElementById("notificationsModal");
    const notificationsClose = document.getElementById("notificationsModalClose");
    const openNotifications = () => notificationsModal?.classList.add("show");
    const closeNotifications = () => notificationsModal?.classList.remove("show");
    notificationsBell?.addEventListener("click", openNotifications);
    notificationsClose?.addEventListener("click", closeNotifications);
    notificationsModal?.addEventListener("click", (event) => {
      if (event.target === notificationsModal) closeNotifications();
    });

    const profileTrigger = document.querySelector(".user-trigger");
    const openProfile = () => showPage("profile");
    profileTrigger?.addEventListener("click", openProfile);

    applyRoleVisibility("");
    loginScreen.style.display = "";
    appShell.style.display = "none";

    const cleanups = [
      mountModule("page-reservation", FacilityReservationModule),
      mountModule("page-visitor", VisitorManagementModule),
      mountModule("page-contract", ContractManagementModule),
      mountModule("page-legal", LegalManagementModule),
      mountModule("page-document", DocumentManagementModule),
      mountModule("page-hr-document", HrDocumentManagementModule),
      mountModule("page-compliance", RecordsComplianceModule),
      mountModule("page-reports", ReportsModule),
      mountModule("page-finance", FinanceModule),
      mountModule("page-hrdash", HrDashboardModule),
      mountModule("page-ai-reservation", FacilityAiReservationModule),
      mountModule("page-user-management", UserManagementModule),
      mountModule("page-profile", ProfileModule),
      mountModule("settings-container", SettingsModule),
    ];

    return () => {
      form?.removeEventListener("submit", login);
      document.removeEventListener("click", clickHandler);
      sidebarToggle?.removeEventListener("click", toggleSidebar);
      notificationsBell?.removeEventListener("click", openNotifications);
      notificationsClose?.removeEventListener("click", closeNotifications);
      profileTrigger?.removeEventListener("click", openProfile);
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [html]);

  if (html === null) return null;
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
