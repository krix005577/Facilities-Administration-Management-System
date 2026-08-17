import { POLICIES } from "../constants.js";

export default function PoliciesTab() {
  return (
    <div className="card-panel">
      <div className="toolbar-row">
        <h2 style={{ margin: 0 }}>Policies</h2>
      </div>
      {POLICIES.length === 0 ? (
        <div style={{ minHeight: 220, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 7, color: "var(--text-muted)" }}>
          <strong style={{ color: "var(--text-primary)" }}>No policy documents</strong>
          <span>Policy data will appear here when records are provided.</span>
        </div>
      ) : (
        <div className="file-grid">
          {POLICIES.map((name) => (
            <div className="file-card" key={name}>
              <div>
                <div className="file-title">{name}</div>
                <div className="file-date">Company Policy Document</div>
              </div>
              <div className="file-actions">
                <button className="btn btn-secondary btn-sm" type="button">View</button>
                <button className="btn btn-secondary btn-sm" type="button">Download</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
