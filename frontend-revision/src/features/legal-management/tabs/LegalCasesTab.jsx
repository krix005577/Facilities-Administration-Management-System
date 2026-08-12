import { useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import { CASE_STATUSES } from "../constants.js";

export default function LegalCasesTab({ cases, onOpenCase }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return cases
      .filter((c) => !s || `${c.caseNumber} ${c.employee} ${c.client} ${c.issue}`.toLowerCase().includes(s))
      .filter((c) => !status || c.status === status);
  }, [cases, search, status]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  return (
    <div className="card-panel">
      <h2>Legal Cases</h2>
      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search case no., employee, client, or issue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="category-select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {CASE_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Case Number</th>
              <th>Employee</th>
              <th>Client</th>
              <th>Issue</th>
              <th>Status</th>
              <th>Assigned Lawyer</th>
              <th>Next Hearing</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No legal cases match your search.
                </td>
              </tr>
            ) : (
              visible.map((item) => (
                <tr key={item.caseNumber} style={{ cursor: "pointer" }} onClick={onOpenCase}>
                  <td>
                    <strong>{item.caseNumber}</strong>
                  </td>
                  <td>{item.employee}</td>
                  <td>{item.client}</td>
                  <td>{item.issue}</td>
                  <td>
                    <span className={`badge-status ${item.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>{item.lawyer}</td>
                  <td>{item.hearing}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
    </div>
  );
}
