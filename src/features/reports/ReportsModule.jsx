import { useEffect, useState } from "react";
import VisitorReportsTab from "./tabs/VisitorReportsTab.jsx";
import ContractReportsTab from "./tabs/ContractReportsTab.jsx";
import LegalReportsTab from "./tabs/LegalReportsTab.jsx";
import DocumentReportsTab from "./tabs/DocumentReportsTab.jsx";
import FacilityReportsTab from "./tabs/FacilityReportsTab.jsx";

export default function ReportsModule() {
  const [activeSubtab, setActiveSubtab] = useState("reports-visitor");

  // Bridge: the left sidebar's submenu buttons (outside this component,
  // rendered by the legacy shell markup) are the entry points for switching
  // sub-tabs — same pattern as Legal Management and Facility Reservation.
  // Reports-legal and reports-document are admin-only in the sidebar
  // (data-role="admin" on those two buttons), so an HR user never sees a
  // button that would set activeSubtab to either — no extra role check
  // needed here.
  useEffect(() => {
    const buttons = document.querySelectorAll('.submenu-item[data-target="reports"]');
    function handleClick(e) {
      const subtab = e.currentTarget.getAttribute("data-subtab");
      if (subtab) setActiveSubtab(subtab);
    }
    buttons.forEach((b) => b.addEventListener("click", handleClick));
    return () => buttons.forEach((b) => b.removeEventListener("click", handleClick));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Reports</h1>
        <p>Generate and export reports across all Facilities &amp; Administration modules.</p>
      </div>

      {activeSubtab === "reports-visitor" && <VisitorReportsTab />}
      {activeSubtab === "reports-contract" && <ContractReportsTab />}
      {activeSubtab === "reports-legal" && <LegalReportsTab />}
      {activeSubtab === "reports-document" && <DocumentReportsTab />}
      {activeSubtab === "reports-facility" && <FacilityReportsTab />}
    </div>
  );
}
