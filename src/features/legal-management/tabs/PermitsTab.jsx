import { useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import { PERMIT_STATUSES } from "../constants.js";
import { formatDisplayDate, daysRemaining } from "../utils.js";

export default function PermitsTab({ permits, actions }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const expiringSoon = useMemo(
    () => permits.filter((p) => daysRemaining(p.expires) <= 30),
    [permits]
  );

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return permits
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !s || item.permit.toLowerCase().includes(s))
      .filter(({ item }) => !status || item.status === status);
  }, [permits, search, status]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  return (
    <div>
      {expiringSoon.length > 0 && (
        <div className="alert-banner show">
          {expiringSoon.map((p, i) => (
            <span key={p.permit}>
              {i > 0 && <br />}⚠ {p.permit} expires in {daysRemaining(p.expires)} days.
            </span>
          ))}
        </div>
      )}
      <div className="card-panel">
        <h2>Permits &amp; Licenses</h2>
        <div className="toolbar-row">
          <div className="search-box" style={{ width: 260 }}>
            <input
              type="text"
              placeholder="Search permit name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="category-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Statuses</option>
            {PERMIT_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="table-container">
          <table className="core-table">
            <thead>
              <tr>
                <th>Permit</th>
                <th>Status</th>
                <th>Expires</th>
                <th>Days Remaining</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No permits match your search.
                  </td>
                </tr>
              ) : (
                visible.map(({ item, index }) => (
                  <tr key={`${item.permit}-${index}`}>
                    <td>
                      <strong>{item.permit}</strong>
                    </td>
                    <td>
                      <span className={`badge-status ${item.status.toLowerCase()}`}>{item.status}</span>
                    </td>
                    <td>{formatDisplayDate(item.expires)}</td>
                    <td>{daysRemaining(item.expires)} days</td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => window.alert(`Opening permit record for ${item.permit}...`)}
                      >
                        View
                      </button>{" "}
                      <button className="btn btn-primary btn-sm" onClick={() => actions.renew(index)}>
                        Renew
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
      </div>
    </div>
  );
}
