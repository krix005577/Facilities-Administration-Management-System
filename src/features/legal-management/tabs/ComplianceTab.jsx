import { useMemo, useState } from "react";

export default function ComplianceTab({ employees }) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return employees.filter((e) => e.name.toLowerCase().includes(s));
  }, [employees, search]);

  return (
    <div className="card-panel">
      <h2>Compliance Checklist</h2>
      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search employee name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="employee-checklist-list">
        {filtered.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No employees found.</p>
        ) : (
          filtered.map((emp) => {
            const total = emp.checklist.length;
            const completed = emp.checklist.filter((c) => c.done).length;

            // Three-tier status: fully compliant (green), partially
            // compliant / pending (yellow), non-compliant (red) — mirrors
            // the legacy renderComplianceChecklist().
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

            return (
              <div className="employee-checklist-card" key={emp.name}>
                <div className="employee-checklist-header">
                  <div>
                    <div className="employee-checklist-name">{emp.name}</div>
                    <div className="employee-checklist-dept">{emp.department || "—"}</div>
                  </div>
                  <span className={`badge-status ${statusClass}`}>
                    {statusLabel} · {completed}/{total}
                  </span>
                </div>
                <div className="checklist-grid">
                  {emp.checklist.map((c) => (
                    <div className="checklist-item" key={c.item}>
                      <span>{c.item}</span>
                      <span className={`check-mark ${c.done ? "check-compliant" : "check-pending"}`}>
                        {c.done ? "✓ Compliant" : "— Pending"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
      <button
        className="btn btn-secondary"
        style={{ marginTop: 16 }}
        onClick={() => window.alert("Proof of compliance uploaded for review.")}
      >
        Upload Proof of Compliance
      </button>
    </div>
  );
}
