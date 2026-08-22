import { useEffect, useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";

export default function AuditLogTab() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadLogs();
  }, []);

  async function loadLogs() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "/api/reservation-activity-logs",
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load activity logs.");
      }

      const data = await response.json();

      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load activity logs.");
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      const reservation = log.reservation || {};
      const facility = reservation.facility || {};
      const performedBy = log.user || {};

      const searchText = [
        log.action,
        log.description,
        facility.name,
        reservation.purpose,
        performedBy.name,
        performedBy.email,
        log.old_status,
        log.new_status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search ||
        searchText.includes(search.toLowerCase());

      const matchesAction =
        !actionFilter ||
        log.action === actionFilter;

      return matchesSearch && matchesAction;
    });
  }, [logs, search, actionFilter]);

  const { page, totalPages, start, setPage } =
    usePager(filtered.length);

  useEffect(() => {
    setPage(1);
  }, [search, actionFilter, setPage]);

  const visible = filtered.slice(start, start + 8);

  function formatDateTime(value) {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function getStatusLabel(status) {
    return status || "—";
  }

  function getActionClass(action) {
    const value = String(action || "").toLowerCase();

    if (value.includes("approved")) {
      return "approved";
    }

    if (value.includes("rejected")) {
      return "rejected";
    }

    if (value.includes("cancelled")) {
      return "cancelled";
    }

    if (value.includes("expired")) {
      return "expired";
    }

    if (value.includes("created")) {
      return "pending";
    }

    return "";
  }

  return (
    <div className="card-panel">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          marginBottom: 18,
        }}
      >
        <div>
          <h2 style={{ marginBottom: 4 }}>
            Reservation Audit Log
          </h2>

          <div
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
            }}
          >
            Track reservation actions and status changes.
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={loadLogs}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="toolbar-row">
        <div
          className="search-box"
          style={{ width: 300 }}
        >
          <input
            type="text"
            placeholder="Search activity, facility, user..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="category-select"
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Actions</option>
          <option value="created">
            Created
          </option>
          <option value="Approved reservation">
            Approved
          </option>
          <option value="Rejected reservation">
            Rejected
          </option>
          <option value="Cancelled reservation">
            Cancelled
          </option>
          <option value="Expired reservation">
            Expired
          </option>
        </select>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setSearch("");
            setActionFilter("");
            setPage(1);
          }}
          disabled={!search && !actionFilter}
        >
          Clear Filters
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: "12px 14px",
            marginBottom: 16,
            borderRadius: 8,
            backgroundColor: "rgba(220, 53, 69, 0.08)",
            color: "#dc3545",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Action</th>
              <th>Facility</th>
              <th>Performed By</th>
              <th>Status Change</th>
              <th>Details</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: "center",
                    padding: "48px 20px",
                  }}
                >
                  Loading activity logs...
                </td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    textAlign: "center",
                    padding: "48px 20px",
                  }}
                >
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    {logs.length === 0
                      ? "No activity logs yet"
                      : "No matching activity"}
                  </div>

                  <div
                    style={{
                      fontSize: 13,
                      color: "var(--text-muted)",
                    }}
                  >
                    {logs.length === 0
                      ? "Reservation actions will appear here."
                      : "Try adjusting your search or action filter."}
                  </div>
                </td>
              </tr>
            ) : (
              visible.map((log) => {
                const reservation =
                  log.reservation || {};

                const facility =
                  reservation.facility || {};

                const performedBy =
                  log.user || {};

                return (
                  <tr key={log.id}>
                    <td>
                      <div style={{ fontSize: 13 }}>
                        {formatDateTime(log.created_at)}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`badge-status ${getActionClass(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {facility.name || "—"}
                      </strong>
                    </td>

                    <td>
                      {performedBy.name || "System"}
                    </td>

                    <td>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {getStatusLabel(log.old_status)}
                      </span>

                      <span
                        style={{
                          margin: "0 6px",
                          color: "var(--text-muted)",
                        }}
                      >
                        →
                      </span>

                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {getStatusLabel(log.new_status)}
                      </span>
                    </td>

                    <td>
                      <span
                        style={{
                          fontSize: 12,
                          color: "var(--text-muted)",
                        }}
                      >
                        {log.description || "—"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pager
        page={page}
        totalPages={totalPages}
        totalItems={filtered.length}
        onPageChange={setPage}
      />
    </div>
  );
}