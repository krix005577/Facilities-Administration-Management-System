import { useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import { VISITOR_TYPES } from "../constants.js";

export default function VisitorListTab({
  visitors,
  isAdmin,
  onView,
  onEdit,
  onCheckIn,
  onCheckOut,
  onPrintPass
}) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = useMemo(() => {
    return visitors
      .filter((v) => `${v.firstName} ${v.lastName}`.toLowerCase().includes(search.toLowerCase()))
      .filter((v) => !typeFilter || v.type === typeFilter)
      .filter((v) => !statusFilter || v.status === statusFilter);
  }, [visitors, search, typeFilter, statusFilter]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  return (
    <div className="card-panel">
      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search visitor name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="category-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          {VISITOR_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          className="category-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option>Expected</option>
          <option>Inside</option>
          <option>Checked Out</option>
        </select>
      </div>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Visitor</th>
              <th>Type</th>
              <th>Purpose</th>
              <th>Check-In</th>
              <th>Check-Out</th>
              <th>Status</th>
              {!isAdmin && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 6 : 7} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No visitors match your search.
                </td>
              </tr>
            ) : (
              visible.map((v) => (
                <tr key={v.id}>
                  <td>
                    <strong>
                      {v.firstName} {v.lastName}
                    </strong>
                    {v.company && (
                      <>
                        <br />
                        <small style={{ color: "var(--text-muted)" }}>{v.company}</small>
                      </>
                    )}
                  </td>
                  <td>{v.type}</td>
                  <td>{v.purpose}</td>
                  <td>{v.checkedInAt || "—"}</td>
                  <td>{v.checkedOutAt || "—"}</td>
                  <td>
                    <span className={`badge-status ${v.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {v.status}
                    </span>
                  </td>
                  {!isAdmin && (
                  <td>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onView(v.id)}
                    >
                      View
                    </button>{" "}

                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onEdit(v.id)}
                    >
                      Edit
                    </button>{" "}

                    {v.status === "Expected" && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onCheckIn(v.id)}
                      >
                        Check-In
                      </button>
                    )}

                    {v.status === "Inside" && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onCheckOut(v.id)}
                      >
                        Check-Out
                      </button>
                    )}{" "}

                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onPrintPass(v.id)}
                    >
                      Print Pass
                    </button>
                  </td>
                )}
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
