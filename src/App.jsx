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
import PublicVisitorRegistration from "./features/public-visitor/PublicVisitorRegistration.jsx";

// This build keeps most of the original app's markup and script.js logic
// intact (minimal refactor) instead of rewriting ~3,300 lines of imperative
// DOM code into React state/components. React's job here is the app shell:
// it fetches the static markup partial (public/app-shell.html, extracted
// verbatim from the original index.html body) and injects it, then loads
// the original script (public/legacy-script.js, lightly patched — see
// comments in that file) which drives all behavior via getElementById/
// onclick just like before.
//
// The Facility Reservation section (#page-reservation), the Visitor
// Management section (#page-visitor), the Contract Management section
// (#page-contract), the Legal Management section (#page-legal), the
// Document Management sections (#page-document, #page-hr-document), the
// Records & Compliance section (#page-compliance), and the Reports section
// (#page-reports), and the User Profile section (#page-profile) are the
// pieces converted so far to real React component trees with hooks (see
// src/features/facility-reservation, src/features/visitor-management,
// src/features/contract-management, src/features/legal-management,
// src/features/document-management, src/features/records-compliance,
// src/features/reports, and src/features/profile).
// Once the legacy script has finished its initial bind/render pass, we
// mount those components into their respective sections, which replaces
// the legacy-rendered markup there and takes over its behavior — state,
// filtering, and localStorage read/writes — entirely in React from that
// point on. The rest of the app (sidebar nav, Home dashboard, other
// modules) is untouched and keeps working exactly as before, since it
// only depends on each section having the "page-view" wrapper it already
// has.
export default function App() {
  const publicVisitorMatch =
    window.location.pathname.match(/^\/visitor\/([^/]+)\/?$/);

  if (publicVisitorMatch) {
    const token = decodeURIComponent(publicVisitorMatch[1]);

    return <PublicVisitorRegistration token={token} />;
  }

  return <SystemApp />;
}

function SystemApp() {

  const [html, setHtml] = useState(null);
  const [legacyReady, setLegacyReady] = useState(false);

  // Step 1: fetch and inject the original markup.
  useEffect(() => {
    let cancelled = false;
    fetch("/app-shell.html")
      .then((res) => res.text())
      .then((text) => {
        if (!cancelled) setHtml(text);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Step 2: once the markup is in the DOM, load the legacy script and run
  // its init routine explicitly (DOMContentLoaded has already fired by the
  // time React mounts, so the script can't rely on that event). We wait
  // for this to finish — it binds sidebar nav events against the original
  // markup — before handing #page-reservation over to React in step 3.
  useEffect(() => {
    if (html === null) return;

    window.__FA_REACT_MOUNT__ = true;

    let existing = document.getElementById("legacy-fa-script");
    if (existing) {
      // Script already loaded (e.g. React StrictMode double-effect) — just
      // re-run init against the freshly-injected markup.
      if (window.faInit) window.faInit();
      setLegacyReady(true);
      return;
    }

    const script = document.createElement("script");
    script.id = "legacy-fa-script";
    script.src = "/legacy-script.js";
    script.onload = () => {
      if (window.faInit) window.faInit();
      setLegacyReady(true);
    };
    document.body.appendChild(script);
  }, [html]);

  // Step 3: mount the real React Facility Reservation module into
  // #page-reservation. This replaces the legacy markup/behavior for that
  // section only; sidebar navigation still shows/hides the section by
  // toggling "active-view" on it, same as before.
  useEffect(() => {
    if (!legacyReady) return undefined;
    const container = document.getElementById("page-reservation");
    if (!container) return undefined;

    const root = createRoot(container);
    root.render(<FacilityReservationModule />);
    return () => root.unmount();
  }, [legacyReady]);

  // Step 4: same handoff, this time for the Visitor Management module into
  // #page-visitor.
  useEffect(() => {
    if (!legacyReady) return undefined;
    const container = document.getElementById("page-visitor");
    if (!container) return undefined;

    const root = createRoot(container);
    root.render(<VisitorManagementModule />);
    return () => root.unmount();
  }, [legacyReady]);

  // Step 5: same handoff, this time for the Contract Management module
  // into #page-contract.
  useEffect(() => {
    if (!legacyReady) return undefined;
    const container = document.getElementById("page-contract");
    if (!container) return undefined;

    const root = createRoot(container);
    root.render(<ContractManagementModule />);
    return () => root.unmount();
  }, [legacyReady]);

  // Step 6: same handoff, this time for the Legal Management module into
  // #page-legal.
  useEffect(() => {
    if (!legacyReady) return undefined;
    const container = document.getElementById("page-legal");
    if (!container) return undefined;

    const root = createRoot(container);
    root.render(<LegalManagementModule />);
    return () => root.unmount();
  }, [legacyReady]);

  // Step 7: same handoff, this time for the Admin Document Management
  // module into #page-document.
  useEffect(() => {
    if (!legacyReady) return undefined;
    const container = document.getElementById("page-document");
    if (!container) return undefined;

    const root = createRoot(container);
    root.render(<DocumentManagementModule />);
    return () => root.unmount();
  }, [legacyReady]);

  // Step 8: same handoff, this time for the HR Document Management module
  // into #page-hr-document.
  useEffect(() => {
    if (!legacyReady) return undefined;
    const container = document.getElementById("page-hr-document");
    if (!container) return undefined;

    const root = createRoot(container);
    root.render(<HrDocumentManagementModule />);
    return () => root.unmount();
  }, [legacyReady]);

  // Step 9: same handoff, this time for the Records & Compliance module
  // into #page-compliance.
  useEffect(() => {
    if (!legacyReady) return undefined;
    const container = document.getElementById("page-compliance");
    if (!container) return undefined;

    const root = createRoot(container);
    root.render(<RecordsComplianceModule />);
    return () => root.unmount();
  }, [legacyReady]);

  // Step 10: same handoff, this time for the Reports module into
  // #page-reports.
  useEffect(() => {
    if (!legacyReady) return undefined;
    const container = document.getElementById("page-reports");
    if (!container) return undefined;

    const root = createRoot(container);
    root.render(<ReportsModule />);
    return () => root.unmount();
  }, [legacyReady]);

  // Step 11: same handoff, this time for the User Profile module into
  // #page-profile.
  useEffect(() => {
    if (!legacyReady) return undefined;
    const container = document.getElementById("page-profile");
    if (!container) return undefined;

    const root = createRoot(container);
    root.render(<ProfileModule />);
    return () => root.unmount();
  }, [legacyReady]);

  if (html === null) {
    return null;
  }

  // dangerouslySetInnerHTML is intentional: this markup is our own static
  // asset (not user input), and the legacy script depends on it being real
  // DOM (not JSX-managed) since it manipulates elements directly by id/
  // class. #page-reservation inside it is handed off to React in step 3
  // above.
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
