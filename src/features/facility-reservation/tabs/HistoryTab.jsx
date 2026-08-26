import { useMemo, useState } from "react";
import { formatDisplayDate, todayStr } from "../utils.js";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";

export default function HistoryTab({ reservations }) {
  const [search, setSearch] = useState("");

  const past = useMemo(() => {
    const today = todayStr();
    return reservations
      .filter((r) => r.date < today)
      .filter(
        (r) =>
          !search ||
          `${r.facility} ${r.applicant} ${r.purpose}`.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [reservations, search]);

  const { page, totalPages, start, setPage } = usePager(past.length);
  const visible = past.slice(start, start + 8);

  return (
    <div className="card-panel">
      <h2>Reservation History</h2>
      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search facility, requester, or purpose..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Facility</th>
              <th>Reserved By</th>
              <th>Purpose</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {past.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No past reservations yet.
                </td>
              </tr>
            ) : (
              visible.map((r, i) => {
                const displayStatus = r.status === "Rejected" ? "Rejected" : "Completed";
                return (
                  <tr key={`${r.facility}-${r.date}-${i}`}>
                    <td>{formatDisplayDate(r.date)}</td>
                    <td>
                      <strong>{r.facility}</strong>
                    </td>
                    <td>{r.applicant}</td>
                    <td>{r.purpose}</td>
                    <td>
                      <span className={`badge-status ${displayStatus.toLowerCase()}`}>{displayStatus}</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={totalPages} totalItems={past.length} onPageChange={setPage} />
    </div>
  );
}
