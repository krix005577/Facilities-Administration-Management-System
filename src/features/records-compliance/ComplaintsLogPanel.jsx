import { useMemo, useState } from "react";
import { usePager } from "./usePager.js";
import Pager from "./Pager.jsx";
import { COMPLAINT_STATUSES } from "./constants.js";

export default function ComplaintsLogPanel({ complaints, actions }) {
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return complaints
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !s || `${item.name} ${item.subject}`.toLowerCase().includes(s))
      .filter(({ item }) => !status || item.status === status);
  }, [complaints, search, status]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !subject.trim()) return;
    actions.add(name.trim(), subject.trim());
    setName("");
    setSubject("");
  }

  return (
    <div className="card-panel">
      <h2>Complaints Log</h2>
      <form className="core-form form-inline" style={{ marginBottom: 20 }} onSubmit={handleSubmit}>
        <div className="form-group" style={{ flex: 1 }}>
          <input
            type="text"
            placeholder="Complainant name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="form-group" style={{ flex: 2 }}>
          <input
            type="text"
            placeholder="Subject of complaint..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Log Complaint
        </button>
      </form>
      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search complainant or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="category-select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Complainant</th>
              <th>Subject</th>
              <th>Date Filed</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No complaints match your search.
                </td>
              </tr>
            ) : (
              visible.map(({ item, index }) => (
                <tr key={`${item.name}-${item.date}-${index}`}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{item.subject}</td>
                  <td>{item.date}</td>
                  <td>
                    <span className={`badge-status ${item.status.toLowerCase()}`}>{item.status}</span>
                  </td>
                  <td>
                    {item.status === "Open" ? (
                      <button className="btn btn-success btn-sm" onClick={() => actions.resolve(index)}>
                        Resolve
                      </button>
                    ) : (
                      <span style={{ color: "var(--text-muted)" }}>Resolved</span>
                    )}
                  </td>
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
