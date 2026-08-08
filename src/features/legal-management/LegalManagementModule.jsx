import { useEffect, useState } from "react";
import { useCurrentRole } from "./useCurrentRole.js";
import { useLegalDocuments } from "./useLegalDocuments.js";
import { usePermits } from "./usePermits.js";
import { useLocalStorageList } from "./useLocalStorageList.js";
import { CASES_KEY, COMPLIANCE_KEY } from "./constants.js";
import LegalDocumentsTab from "./tabs/LegalDocumentsTab.jsx";
import PermitsTab from "./tabs/PermitsTab.jsx";
import ComplianceTab from "./tabs/ComplianceTab.jsx";
import LegalCasesTab from "./tabs/LegalCasesTab.jsx";
import PoliciesTab from "./tabs/PoliciesTab.jsx";
import LegalDocModal from "./LegalDocModal.jsx";
import LegalCaseModal from "./LegalCaseModal.jsx";

export default function LegalManagementModule() {
  const [activeSubtab, setActiveSubtab] = useState("legal-documents");
  const [viewingDocIndex, setViewingDocIndex] = useState(null);
  const [caseModalOpen, setCaseModalOpen] = useState(false);

  const role = useCurrentRole();

  const [documents, docActions] = useLegalDocuments(role);
  const [permits, permitActions] = usePermits();
  // Legal Cases and the Compliance Checklist are read-only in the original
  // app (no create/edit UI) — reused generic list hook, no action wrappers.
  const [cases] = useLocalStorageList(CASES_KEY);
  const [employees] = useLocalStorageList(COMPLIANCE_KEY);

  // Bridge: the left sidebar's submenu buttons (outside this component,
  // rendered by the legacy shell markup) are the entry points for switching
  // sub-tabs — same pattern as the other converted modules.
  useEffect(() => {
    const buttons = document.querySelectorAll('.submenu-item[data-target="legal"]');
    function handleClick(e) {
      const subtab = e.currentTarget.getAttribute("data-subtab");
      if (subtab) setActiveSubtab(subtab);
    }
    buttons.forEach((b) => b.addEventListener("click", handleClick));
    return () => buttons.forEach((b) => b.removeEventListener("click", handleClick));
  }, []);

  const viewingDoc = viewingDocIndex === null ? null : documents[viewingDocIndex] || null;

  return (
    <div>
      <div className="page-header">
        <h1>Legal Management System</h1>
        <p>Risk mitigation matrices and case reference models.</p>
      </div>

      {activeSubtab === "legal-documents" && (
        <LegalDocumentsTab documents={documents} actions={docActions} onView={setViewingDocIndex} />
      )}
      {activeSubtab === "legal-permits" && <PermitsTab permits={permits} actions={permitActions} />}
      {activeSubtab === "legal-compliance" && <ComplianceTab employees={employees} />}
      {activeSubtab === "legal-cases" && (
        <LegalCasesTab cases={cases} onOpenCase={() => setCaseModalOpen(true)} />
      )}
      {activeSubtab === "legal-policies" && <PoliciesTab />}

      <LegalDocModal
        document={viewingDoc}
        index={viewingDocIndex}
        onClose={() => setViewingDocIndex(null)}
        onArchive={docActions.archive}
      />
      <LegalCaseModal open={caseModalOpen} onClose={() => setCaseModalOpen(false)} />
    </div>
  );
}
