// Mirrors the legacy "Automated Compliance Scans" card: two static KPIs
// (the original never wired these to real data either) plus a button that
// just shows a mock-scan alert.
export default function ComplianceScansPanel() {
  return (
    <div className="card-panel">
      <h2>Automated Compliance Scans</h2>
      <div className="kpi-grid" style={{ marginBottom: 16 }}>
        <div className="kpi-card" style={{ boxShadow: "none", border: "1px solid var(--border-color)" }}>
          <div className="kpi-title">Data Shred Cycle Bound</div>
          <div className="kpi-value" style={{ fontSize: 24 }}>
            7 Years
          </div>
        </div>
        <div className="kpi-card" style={{ boxShadow: "none", border: "1px solid var(--border-color)" }}>
          <div className="kpi-title">Active Audit Discrepancies</div>
          <div className="kpi-value positive" style={{ fontSize: 24 }}>
            0 Flags
          </div>
        </div>
      </div>
      <button
        className="btn btn-secondary"
        onClick={() => window.alert("Running validation matrix trace across LocalStorage clusters.")}
      >
        Execute System Integrity Scans
      </button>
    </div>
  );
}
