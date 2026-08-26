import { useEffect, useMemo, useState } from "react";
import { useEmbeddedDataList } from "./useEmbeddedDataList.js";
import { CASES_KEY, COMPLIANCE_KEY } from "./constants.js";

const AI_INSIGHTS_KEY = "fa_legal_ai_insights";
import { usePermits } from "./usePermits.js";
import PermitsTab from "./tabs/PermitsTab.jsx";
import ComplianceTab from "./tabs/ComplianceTab.jsx";
import LegalCasesTab from "./tabs/LegalCasesTab.jsx";
import PoliciesTab from "./tabs/PoliciesTab.jsx";
import LegalCaseModal from "./LegalCaseModal.jsx";

function firstValue(item, keys) {
  for (const key of keys) {
    if (item && item[key] !== undefined && item[key] !== null && String(item[key]).trim() !== "") return item[key];
  }
  return "";
}

function formatDate(value) {
  if (!value) return "—";
  return String(value);
}

function statusClass(value) {
  return String(value || "").toLowerCase().replace(/\s+/g, "-");
}

function LegalDocumentsDashboard({ cases, insights }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (selectedIndex >= cases.length) setSelectedIndex(Math.max(0, cases.length - 1));
  }, [cases.length, selectedIndex]);

  const selectedCase = cases[selectedIndex] || null;
  const stats = useMemo(() => {
    const openStatuses = new Set(["open", "under review", "in mediation", "hearing scheduled", "settlement drafted"]);
    const highPriority = cases.filter((item) => String(firstValue(item, ["priority", "Priority"])).trim().toLowerCase() === "high").length;
    const open = cases.filter((item) => openStatuses.has(String(firstValue(item, ["status", "Status"])).trim().toLowerCase())).length;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const closedThisMonth = cases.filter((item) => {
      if (String(firstValue(item, ["status", "Status"])).trim().toLowerCase() !== "closed") return false;
      const closedDate = firstValue(item, ["closed", "closedDate", "dateClosed"]);
      if (!closedDate) return false;
      const date = new Date(closedDate);
      return !Number.isNaN(date.getTime()) && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    }).length;

    const resolutionValues = cases
      .map((item) => Number(firstValue(item, ["resolutionDays", "avgResolution", "resolution"])))
      .filter(Number.isFinite);
    const avgResolution = resolutionValues.length
      ? Math.round(resolutionValues.reduce((sum, value) => sum + value, 0) / resolutionValues.length)
      : 0;

    return { open, highPriority, closedThisMonth, avgResolution };
  }, [cases]);

  const selectedInsight = insights.find((item) => {
    const id = firstValue(item, ["caseNumber", "caseId", "case"]);
    return !id || !selectedCase || String(id) === String(firstValue(selectedCase, ["caseNumber", "caseId", "case"]));
  }) || insights[0] || null;

  const caseTitle = selectedCase ? firstValue(selectedCase, ["title", "issue", "caseTitle"]) : "—";
  const relatedContract = selectedCase ? firstValue(selectedCase, ["relatedContract", "contract", "contractNumber"]) : "—";
  const caseType = selectedCase ? firstValue(selectedCase, ["type", "caseType"]) : "—";
  const opened = selectedCase ? firstValue(selectedCase, ["opened", "openedDate", "dateOpened"]) : "—";
  const closed = selectedCase ? firstValue(selectedCase, ["closed", "closedDate", "dateClosed"]) : "—";
  const priority = selectedCase ? firstValue(selectedCase, ["priority", "Priority"]) : "—";
  const status = selectedCase ? firstValue(selectedCase, ["status", "Status"]) : "—";
  const complianceBasis = selectedCase ? firstValue(selectedCase, ["complianceBasis", "basis", "compliance"]) : "—";
  const assignedDocument = selectedCase ? firstValue(selectedCase, ["assignedDocument", "document", "documentNumber"]) : "—";

  return (
    <div className="legal-dashboard">
      <div className="legal-dashboard-header">
        <div>
          <h1>Legal Management</h1>
          <p>Tracks legal cases, disputes, and compliance matters — including the contracts and documents each case pulls in as evidence.</p>
        </div>
        <button type="button" className="btn btn-primary legal-new-case-btn" popovertarget="new-legal-case-modal">+ New Case</button>
      </div>

      <div className="legal-kpi-grid">
        <div className="legal-kpi-card"><div className="legal-kpi-label">OPEN CASES</div><div className="legal-kpi-value">{stats.open}</div><div className="legal-kpi-note">{stats.open === 0 ? "No open cases" : "Active legal matters"}</div></div>
        <div className="legal-kpi-card"><div className="legal-kpi-label">HIGH PRIORITY</div><div className="legal-kpi-value">{stats.highPriority}</div><div className="legal-kpi-note">{stats.highPriority === 0 ? "No high-priority cases" : "Needs officer review"}</div></div>
        <div className="legal-kpi-card"><div className="legal-kpi-label">CLOSED THIS MONTH</div><div className="legal-kpi-value">{stats.closedThisMonth}</div><div className="legal-kpi-note">{stats.closedThisMonth === 0 ? "No cases closed this month" : "Cases closed this month"}</div></div>
        <div className="legal-kpi-card"><div className="legal-kpi-label">AVG. RESOLUTION</div><div className="legal-kpi-value">{stats.avgResolution}<span> days</span></div><div className="legal-kpi-note">{stats.avgResolution === 0 ? "No resolution data" : "Based on available cases"}</div></div>
      </div>

      <div className="legal-main-grid">
        <section className="legal-panel legal-register-panel">
          <div className="legal-panel-header legal-register-header">
            <div className="legal-register-heading"><h2>Case Register</h2><span>{cases.length ? `${cases.length} open · ${cases.length} total` : "0 open · 0 total"}</span></div>
            <div className="legal-register-controls" aria-label="Case register filters">
              <input type="search" placeholder="Search case..." aria-label="Search case" />
              <select defaultValue="" aria-label="Filter by case type"><option value="">All Types</option></select>
              <select defaultValue="" aria-label="Filter by case status"><option value="">All Statuses</option></select>
            </div>
          </div>
          <div className="legal-table-wrap">
            <table className="legal-register-table">
              <thead><tr><th>CASE</th><th>TYPE</th><th>RELATED CONTRACT</th><th>OPENED</th><th>PRIORITY</th><th>STATUS</th></tr></thead>
              <tbody>
                {!cases.length ? (
                  <tr><td colSpan="6" className="legal-empty-cell"><div className="legal-empty-state"><strong>No case records</strong><span>Case data will appear here when records are provided.</span></div></td></tr>
                ) : cases.map((item, index) => {
                  const number = firstValue(item, ["caseNumber", "caseId", "case"]);
                  const title = firstValue(item, ["title", "issue", "caseTitle"]);
                  const type = firstValue(item, ["type", "caseType"]);
                  const contract = firstValue(item, ["relatedContract", "contract", "contractNumber"]);
                  const openedDate = firstValue(item, ["opened", "openedDate", "dateOpened"]);
                  const itemPriority = firstValue(item, ["priority", "Priority"]);
                  const itemStatus = firstValue(item, ["status", "Status"]);
                  return <tr key={`${number || "case"}-${index}`} className={index === selectedIndex ? "selected" : ""} onClick={() => setSelectedIndex(index)}>
                    <td><span className="legal-case-number">{number || "—"}</span><strong>{title || "—"}</strong></td><td>{type || "—"}</td><td>{contract || "—"}</td><td>{formatDate(openedDate)}</td><td><span className={`legal-pill ${statusClass(itemPriority)}`}>{itemPriority || "—"}</span></td><td><span className={`legal-pill ${statusClass(itemStatus)}`}>{itemStatus || "—"}</span></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="legal-panel legal-detail-panel">
          <div className="legal-panel-header"><h2>Case Detail</h2><span className="legal-detail-collapse" aria-hidden="true">—</span></div>
          {!selectedCase ? <div className="legal-detail-empty"><strong>No case selected</strong><span>Select a case from the register to view<br />its details.</span></div> : <div className="legal-detail-list">
            <div><label>CASE TITLE</label><strong>{caseTitle}</strong></div><div><label>CASE TYPE</label><strong>{caseType}</strong></div><div><label>RELATED CONTRACT</label><strong>{relatedContract}</strong></div><div><label>OPENED / CLOSED</label><strong>{opened} → {closed}</strong></div><div><label>PRIORITY</label><strong>{priority}</strong></div><div><label>STATUS</label><strong>{status}</strong></div><div><label>COMPLIANCE BASIS</label><span>{complianceBasis}</span></div><div><label>ASSIGNED DOCUMENT</label><span className="legal-document-chip">⌕ {assignedDocument}</span></div>
          </div>}
        </section>
      </div>

      <section className="legal-panel legal-ai-panel">
        <div className="legal-ai-header"><div className="legal-ai-title"><div><h2>AI Insights</h2><p>Extracted from the case record via AI analysis</p></div></div><span className="legal-ai-collapse" aria-hidden="true">−</span></div>
        <div className="legal-ai-body">
          <div className="legal-ai-summary">{selectedInsight ? firstValue(selectedInsight, ["summary", "insight", "analysis"]) || "—" : "—"}</div>
          <div className="legal-ai-row"><div><label>SUGGESTED PRIORITY</label><span>{selectedInsight ? firstValue(selectedInsight, ["suggestedPriority", "priority"]) || "—" : "—"}</span></div><button type="button" className="legal-ai-confirm">✓ Confirm</button></div>
          <div className="legal-ai-row"><div><label>SUGGESTED STATUS</label><span>{selectedInsight ? firstValue(selectedInsight, ["suggestedStatus", "status"]) || "—" : "—"}</span></div><button type="button" className="legal-ai-confirm">✓ Confirm</button></div>
          <div className="legal-ai-row"><div><label>COMPLIANCE BASIS DETECTED</label><span>{selectedInsight ? firstValue(selectedInsight, ["complianceBasis", "basis", "compliance"]) || "—" : "—"}</span></div><button type="button" className="legal-ai-confirm">✓ Confirm</button></div>
          <div className="legal-ai-row"><div><label>RECOMMENDED NEXT ACTION</label><span>{selectedInsight ? firstValue(selectedInsight, ["recommendedAction", "nextAction", "action"]) || "—" : "—"}</span></div><button type="button" className="legal-ai-confirm">✓ Confirm</button></div>
          <div className="legal-ai-footer"><span>Last analyzed: {selectedInsight ? firstValue(selectedInsight, ["lastAnalyzed", "analyzedAt", "dateAnalyzed"]) || "—" : "—"}</span><button type="button" className="legal-ai-reanalyze">↻ Re-analyze case document</button></div>
        </div>
      </section>

      <div id="new-legal-case-modal" popover="manual" className="legal-new-case-popover">
        <div className="modal-header"><h2>New Case</h2><button type="button" className="modal-close" popovertarget="new-legal-case-modal" popovertargetaction="hide" aria-label="Close">×</button></div>
        <form className="core-form legal-new-case-form">
          <div className="form-row"><div className="form-group"><label htmlFor="legal-case-number">Case Number</label><input id="legal-case-number" name="caseNumber" type="text" placeholder="Enter case number" /></div><div className="form-group"><label htmlFor="legal-case-type">Case Type</label><select id="legal-case-type" name="caseType" defaultValue=""><option value="" disabled>Select case type</option><option>Contract Dispute</option><option>Compliance Issue</option><option>Property Dispute</option><option>Other</option></select></div></div>
          <div className="form-group"><label htmlFor="legal-case-title">Case Title</label><input id="legal-case-title" name="title" type="text" placeholder="Enter case title" /></div>
          <div className="form-row"><div className="form-group"><label htmlFor="legal-related-contract">Related Contract</label><input id="legal-related-contract" name="relatedContract" type="text" placeholder="Enter contract reference" /></div><div className="form-group"><label htmlFor="legal-opened-date">Opened Date</label><input id="legal-opened-date" name="opened" type="date" /></div></div>
          <div className="form-row"><div className="form-group"><label htmlFor="legal-priority">Priority</label><select id="legal-priority" name="priority" defaultValue=""><option value="" disabled>Select priority</option><option>High</option><option>Medium</option><option>Low</option></select></div><div className="form-group"><label htmlFor="legal-status">Status</label><select id="legal-status" name="status" defaultValue=""><option value="" disabled>Select status</option><option>Under Review</option><option>In Mediation</option><option>Hearing Scheduled</option><option>Settlement Drafted</option><option>Closed</option></select></div></div>
          <div className="form-group"><label htmlFor="legal-compliance-basis">Compliance Basis</label><input id="legal-compliance-basis" name="complianceBasis" type="text" placeholder="Enter compliance basis or applicable rule" /></div>
          <div className="form-group"><label htmlFor="legal-case-description">Case Description</label><textarea id="legal-case-description" name="description" rows="4" placeholder="Enter case details, dispute, or compliance matter"></textarea></div>
          <div className="form-group"><label htmlFor="legal-assigned-document">Assigned Document</label><input id="legal-assigned-document" name="assignedDocument" type="text" placeholder="Enter document reference" /></div>
          <div className="modal-footer"><button type="button" className="btn btn-secondary" popovertarget="new-legal-case-modal" popovertargetaction="hide">Cancel</button><button type="button" className="btn btn-primary">Create Case</button></div>
        </form>
      </div>
    </div>
  );
}

export default function LegalManagementModule() {
  const [cases] = useEmbeddedDataList(CASES_KEY);
  const [insights] = useEmbeddedDataList(AI_INSIGHTS_KEY);
  const [permits, permitActions] = usePermits();
  const [employees] = useEmbeddedDataList(COMPLIANCE_KEY);
  const [caseModalOpen, setCaseModalOpen] = useState(false);

  return (
    <div>
      <div className="page-header">
        <h1>Legal Management System</h1>
        <p>Legal documents, permits, compliance matters, cases, and policies.</p>
      </div>

      <div id="legal-documents" className="subtab-view active-subtab">
        <LegalDocumentsDashboard cases={cases} insights={insights} />
      </div>

      <div id="legal-permits" className="subtab-view">
        <PermitsTab permits={permits} actions={permitActions} />
      </div>

      <div id="legal-compliance" className="subtab-view">
        <ComplianceTab employees={employees} />
      </div>

      <div id="legal-cases" className="subtab-view">
        <LegalCasesTab cases={cases} onOpenCase={() => setCaseModalOpen(true)} />
        <LegalCaseModal open={caseModalOpen} onClose={() => setCaseModalOpen(false)} />
      </div>

      <div id="legal-policies" className="subtab-view">
        <PoliciesTab />
      </div>
    </div>
  );
}
