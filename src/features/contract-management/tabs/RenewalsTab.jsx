import { useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import { formatDisplayDate } from "../utils.js";

export default function RenewalsTab({ contracts, onRenew, onArchive }) {
  const [search, setSearch] = useState("");

  const nearing = useMemo(() => {
    const today = new Date();
    return contracts
      .filter((c) => c.status !== "Expired" && c.status !== "Terminated")
      .map((c) => ({
        ...c,
        daysRemaining: Math.ceil((new Date(c.end) - today) / (1000 * 60 * 60 * 24)),
      }))
      .filter((c) => c.daysRemaining <= 60)
      .filter((c) => !search || `${c.name} ${c.party}`.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [contracts, search]);

  const { page, totalPages, start, setPage } = usePager(nearing.length);
  const visible = nearing.slice(start, start + 8);

  const expiringSoon = nearing.filter((c) => c.daysRemaining <= 30);

  return (
    <div>
      {expiringSoon.length > 0 && (
        <div className="alert-banner show">
          {expiringSoon.map((c, i) => (
            <span key={c.id}>
              ⚠ {c.type} Contract "{c.name}" ({c.party}) expires in {c.daysRemaining} days.
              {i < expiringSoon.length - 1 && <br />}
            </span>
          ))}
        </div>
      )}
      <div className="card-panel">
        <h2>Contracts Nearing Expiration</h2>
        <div className="toolbar-row">
          <div className="search-box" style={{ width: 260 }}>
            <input
              type="text"
              placeholder="Search contract name or party..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="table-container">
          <table className="core-table">
            <thead>
              <tr>
                <th>Contract</th>
                <th>Expires In</th>
                <th>Expiration Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {nearing.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No contracts nearing expiration.
                  </td>
                </tr>
              ) : (
                visible.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.party}</strong>
                      <br />
                      <small style={{ color: "var(--text-muted)" }}>{c.name}</small>
                    </td>
                    <td>{c.daysRemaining} days</td>
                    <td>{formatDisplayDate(c.end)}</td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => onRenew(c.id)}>
                        Renew Now
                      </button>{" "}
                      <button className="btn btn-danger btn-sm" onClick={() => onArchive(c.id)}>
                        Archive
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} totalPages={totalPages} totalItems={nearing.length} onPageChange={setPage} />
      </div>
    </div>
  );
}
