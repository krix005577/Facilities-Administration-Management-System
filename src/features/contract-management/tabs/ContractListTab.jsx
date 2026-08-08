import { useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import { CONTRACT_TYPES, CONTRACT_STATUSES } from "../constants.js";
import { formatDisplayDate } from "../utils.js";

export default function ContractListTab({ contracts, isHr, onView, onEdit, onArchive, onRestore, viewMode = "active", onViewModeChange }) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    const archived = viewMode === "archived";
    return contracts
      .filter((c) => (c.archived || false) === archived)
      .filter(
        (c) =>
          c.number.toLowerCase().includes(s) ||
          c.name.toLowerCase().includes(s) ||
          c.party.toLowerCase().includes(s)
      )
      .filter((c) => !typeFilter || c.type === typeFilter)
      .filter((c) => !statusFilter || c.status === statusFilter);
  }, [contracts, search, typeFilter, statusFilter, viewMode]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  function handleArchive(id) {
    if (window.confirm("Archive this contract?")) {
      onArchive(id);
    }
  }

  function handleRestore(id) {
    if (window.confirm("Restore this contract?")) {
      onRestore(id);
    }
  }

  return (
    <div className="card-panel">
      <div className="toolbar-row" style={{ marginBottom: 12, justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <button 
            className={`btn ${viewMode === "active" ? "btn-primary" : "btn-secondary"} btn-sm`}
            onClick={() => onViewModeChange("active")}
          >
            Active Contracts ({contracts.filter(c => !c.archived).length})
          </button>
          <button 
            className={`btn ${viewMode === "archived" ? "btn-primary" : "btn-secondary"} btn-sm`}
            onClick={() => onViewModeChange("archived")}
          >
            Archived Contracts ({contracts.filter(c => c.archived).length})
          </button>
        </div>
      </div>
      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search contract no., name, or party..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="category-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          {CONTRACT_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          className="category-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {CONTRACT_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Contract No.</th>
              <th>Contract Name</th>
              <th>Type</th>
              <th>Client/Employee</th>
              <th>Status</th>
              <th>Expiration</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No contracts match your search.
                </td>
              </tr>
            ) : (
              visible.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.number}</strong>
                  </td>
                  <td>{item.name}</td>
                  <td>{item.type}</td>
                  <td>{item.party}</td>
                  <td>
                    <span className={`badge-status ${item.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {item.status}
                    </span>
                    {item.terminationRequested && (
                      <>
                        <br />
                        <span
                          className="badge-status pending-approval"
                          style={{ marginTop: 4, display: "inline-block" }}
                        >
                          Termination Requested
                        </span>
                      </>
                    )}
                  </td>
                  <td>{formatDisplayDate(item.end)}</td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => onView(item.id)}>
                      View
                    </button>{" "}
                    {viewMode === "active" && !isHr && (
                      <button className="btn btn-secondary btn-sm" onClick={() => onEdit(item.id)}>
                        Edit
                      </button>
                    )}{" "}
                    {viewMode === "archived" ? (
                      <button className="btn btn-secondary btn-sm" onClick={() => handleRestore(item.id)}>
                        Restore
                      </button>
                    ) : (
                      <button className="btn btn-danger btn-sm" onClick={() => handleArchive(item.id)}>
                        Archive
                      </button>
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
