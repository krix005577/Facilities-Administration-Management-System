import { useMemo, useState } from "react";
import DonutChart from "./DonutChart.jsx";
import BarChart from "./BarChart.jsx";

// Mirrors the legacy "Employee Compliance Checklist" card on the Records &
// Compliance page — the same data as Legal Management's checklist, but
// paired with the compliance-rate donut/bar (renderComplianceRateDonut())
// and no status filter, matching the original markup.
export default function EmployeeChecklistPanel({ employees }) {
  const [search, setSearch] = useState("");

  const { full, partial, none, rate } = useMemo(() => {
    let f = 0,
      p = 0,
      n = 0;
    employees.forEach((emp) => {
      const total = emp.checklist.length;
      const done = emp.checklist.filter((c) => c.done).length;
      if (done === total) f++;
      else if (done === 0) n++;
      else p++;
    });
    const r = employees.length ? Math.round((f / employees.length) * 100) : 0;
    return { full: f, partial: p, none: n, rate: r };
  }, [employees]);

  const segments = [
    { label: "Fully Compliant", value: full, color: "var(--success)" },
    { label: "Partially Compliant", value: partial, color: "var(--warning)" },
    { label: "Non-Compliant", value: none, color: "var(--danger)" },
  ];

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return employees.filter((e) => e.name.toLowerCase().includes(s));
  }, [employees, search]);

  return (
    <div className="card-panel">
      <h2>Employee Compliance Checklist</h2>
      <div className="analytics-row">
        <DonutChart segments={segments} centerValue={`${rate}%`} centerLabel="Compliant" />
        <BarChart title="Compliance Breakdown" bars={segments} />
      </div>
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
