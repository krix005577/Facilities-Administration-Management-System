import { useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";

export default function BookingsTab({ reservations, actions, isAdmin, onEdit }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Keep the original array index attached to each row so Edit/Delete still
  // reference the correct entry after filtering — same trick the legacy
  // renderer used.
  const filtered = useMemo(() => {
    return reservations
      .map((item, idx) => ({ item, idx }))
      .filter(
        ({ item }) =>
          !search ||
          `${item.facility} ${item.applicant} ${item.department || ""} ${item.purpose}`
            .toLowerCase()
            .includes(search.toLowerCase())
      )
      .filter(({ item }) => !statusFilter || item.status === statusFilter);
  }, [reservations, search, statusFilter]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  function handleDelete(id) {
    if (window.confirm("Confirm archive of this reservation?")) {
      actions.remove(id);
    }
  }

  return (
    <div className="card-panel">
      <h2>All Bookings</h2>
      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search facility, requester, or purpose..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="category-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option>Approved</option>
          <option>Pending</option>
          <option>Rejected</option>
        </select>
      </div>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Target Space</th>
              <th>Requested By</th>
              <th>Date/Time</th>
              <th>Status</th>
              {!isAdmin && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 4 : 5} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No bookings match your search.
                </td>
              </tr>
            ) : (
              visible.map(({ item, idx }) => (
                <tr key={idx}>
                  <td>
                    <strong>{item.facility}</strong>
                  </td>
                  <td>
                    {item.applicant}
                    {item.department && (
                      <>
                        <br />
                        <small style={{ color: "var(--text-muted)" }}>{item.department}</small>
                      </>
                    )}
                  </td>
                  <td>
                    {item.date} @ {item.time}
                    {item.endTime ? ` – ${item.endTime}` : ""}
                  </td>
                  <td>
                    <span className={`badge-status ${item.status.toLowerCase()}`}>{item.status}</span>
                  </td>
                  {!isAdmin && (
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => onEdit(item.id)}>
                        Edit
                      </button>{" "}
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(item.id)}
                      >
                        Archive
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
