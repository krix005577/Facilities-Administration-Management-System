import { useLocalStorageList } from "./useLocalStorageList.js";
import { useComplaints } from "./useComplaints.js";
import { DOCS_KEY, DOCS_HR_KEY, LEGAL_DOCS_KEY, COMPLIANCE_KEY } from "./constants.js";
import ComplianceScansPanel from "./ComplianceScansPanel.jsx";
import EmployeeChecklistPanel from "./EmployeeChecklistPanel.jsx";
import RecordsOnFilePanel from "./RecordsOnFilePanel.jsx";
import ComplaintsLogPanel from "./ComplaintsLogPanel.jsx";

// Unlike the other converted modules, this page has no sub-tabs and no
// submenu bridge — it's a single admin-only menu item (data-target=
// "compliance") that mounts once and owns its whole section, same as
// Document Management.
export default function RecordsComplianceModule() {
  // Read-only sources shared across other modules — no action wrappers,
  // matching the legacy page which never writes to these here.
  const [docs] = useLocalStorageList(DOCS_KEY);
  const [docsHr] = useLocalStorageList(DOCS_HR_KEY);
  const [legalDocs] = useLocalStorageList(LEGAL_DOCS_KEY);
  const [employees] = useLocalStorageList(COMPLIANCE_KEY);

  const [complaints, complaintActions] = useComplaints();

  return (
    <div>
      <div className="page-header">
        <h1>Records Retention &amp; Compliance</h1>
        <p>Historical audit streams, system policy models, and logs data tracking grids.</p>
      </div>

      <ComplianceScansPanel />
      <EmployeeChecklistPanel employees={employees} />
      <RecordsOnFilePanel docs={docs} docsHr={docsHr} legalDocs={legalDocs} />
      <ComplaintsLogPanel complaints={complaints} actions={complaintActions} />
    </div>
  );
}
