import { useMemo, useState } from "react";
import { formatDisplayDate, todayStr } from "../utils.js";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";

function getStatusStyle(status) {
  switch (status) {
    case "Completed":
      return {
        backgroundColor: "rgba(108, 117, 125, 0.14)",
        borderColor: "rgba(108, 117, 125, 0.45)",
        color: "#495057",
      };

    case "Rejected":
      return {
        backgroundColor: "rgba(220, 53, 69, 0.12)",
        borderColor: "rgba(220, 53, 69, 0.45)",
        color: "#b02a37",
      };

    case "Cancelled":
      return {
        backgroundColor: "rgba(220, 53, 69, 0.12)",
        borderColor: "rgba(220, 53, 69, 0.45)",
        color: "#b02a37",
      };

    case "Expired":
      return {
        backgroundColor: "rgba(253, 126, 20, 0.14)",
        borderColor: "rgba(253, 126, 20, 0.50)",
        color: "#c05600",
      };

    default:
      return {
        backgroundColor: "rgba(108, 117, 125, 0.10)",
        borderColor: "var(--border-color)",
        color: "var(--text-muted)",
      };
  }
}

export default function HistoryTab({
  reservations,
  activityLogs = [],
  activityLogsLoading = false,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("recentlyAdded");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const past = useMemo(() => {
    const today = todayStr();

    const filtered = reservations
      .filter((r) => {
        const status = String(r.status || "").trim();

        if (
          status === "Completed" ||
          status === "Rejected" ||
          status === "Cancelled" ||
          status === "Expired"
        ) {
          return true;
        }

        return status === "Approved" && r.date < today;
      })
      .filter((r) => {
        if (!statusFilter) return true;

        const status = String(r.status || "").trim();

        const displayStatus =
          status === "Approved" && r.date < today
            ? "Expired"
            : status;

        return displayStatus === statusFilter;
      })
      .filter(
        (r) =>
          !search ||
          `${r.facility} ${r.applicant} ${r.purpose}`
            .toLowerCase()
            .includes(search.toLowerCase())
      );

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "recentlyUpdated": {
          const aTime = a.updated_at
            ? new Date(a.updated_at).getTime()
            : 0;

          const bTime = b.updated_at
            ? new Date(b.updated_at).getTime()
            : 0;

          return bTime - aTime;
        }

        case "reservationNewest":
          return b.date.localeCompare(a.date);

        case "reservationOldest":
          return a.date.localeCompare(b.date);

        case "recentlyAdded":
        default: {
          const aTime = a.created_at
            ? new Date(a.created_at).getTime()
            : 0;

          const bTime = b.created_at
            ? new Date(b.created_at).getTime()
            : 0;

          return bTime - aTime;
        }
      }
    });
  }, [reservations, search, statusFilter, sortBy]);

  const { page, totalPages, start, setPage } = usePager(past.length);

  const visible = past.slice(start, start + 8);

  const selectedActivityLogs = selectedBooking
  ? activityLogs
      .filter(
        (log) =>
          Number(log.reservation_id) === Number(selectedBooking.id)
      )
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      )
  : [];

  return (
    <div className="card-panel">
      <h2>Reservation History</h2>

      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search facility, requester, or purpose..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="category-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          style={{
            borderColor:
              statusFilter === "Completed"
                ? "rgba(108, 117, 125, 0.55)"
                : statusFilter === "Rejected"
                ? "rgba(220, 53, 69, 0.55)"
                : statusFilter === "Cancelled"
                ? "rgba(220, 53, 69, 0.55)"
                : statusFilter === "Expired"
                ? "rgba(253, 126, 20, 0.60)"
                : "var(--border-color)",
            color:
              statusFilter === "Completed"
                ? "#495057"
                : statusFilter === "Rejected"
                ? "#b02a37"
                : statusFilter === "Cancelled"
                ? "#b02a37"
                : statusFilter === "Expired"
                ? "#c05600"
                : "var(--text-primary)",
            fontWeight: statusFilter ? 600 : 400,
          }}
        >
          <option value="">All Statuses</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Expired">Expired</option>
        </select>

        <select
          className="category-select"
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setPage(1);
          }}
        >
          <option value="recentlyAdded">Recently Added</option>
          <option value="recentlyUpdated">Recently Updated</option>
          <option value="reservationNewest">
            Reservation Date — Newest
          </option>
          <option value="reservationOldest">
            Reservation Date — Oldest
          </option>
        </select>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setSearch("");
            setStatusFilter("");
            setSortBy("recentlyAdded");
            setPage(1);
          }}
          disabled={
            !search &&
            !statusFilter &&
            sortBy === "recentlyAdded"
          }
        >
          Clear Filters
        </button>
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
              <th style={{ textAlign: "center" }}>Action</th>
            </tr>
          </thead>

          <tbody>
            {past.length === 0 ? (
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
                    {reservations.length === 0
                      ? "No reservation history yet"
                      : "No matching history"}
                  </div>

                  <div
                    style={{
                      fontSize: 13,
                      color: "var(--text-muted)",
                      lineHeight: 1.5,
                    }}
                  >
                    {reservations.length === 0
                      ? "Completed, rejected, cancelled, and expired reservations will appear here."
                      : "Try adjusting your search or status filter."}
                  </div>
                </td>
              </tr>
            ) : (
              visible.map((r, i) => {
                const status = String(r.status || "").trim();

                const displayStatus =
                  status === "Approved" && r.date < todayStr()
                    ? "Expired"
                    : status;

                return (
                  <tr key={`${r.id}-${i}`}>
                    <td>{formatDisplayDate(r.date)}</td>

                    <td>
                      <strong>{r.facility}</strong>
                    </td>

                    <td>{r.applicant || "—"}</td>

                    <td>{r.purpose || "—"}</td>

                    <td>
                      {(() => {
                          const statusStyle = getStatusStyle(displayStatus);

                          return (
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                padding: "4px 9px",
                                borderRadius: 999,
                                backgroundColor: statusStyle.backgroundColor,
                                border: `1px solid ${statusStyle.borderColor}`,
                                color: statusStyle.color,
                                fontSize: 11,
                                fontWeight: 700,
                                whiteSpace: "nowrap",
                              }}
                            >
                              {displayStatus}
                            </span>
                          );
                        })()}
                    </td>

                    <td style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedBooking(r)}
                      >
                        View Details
                      </button>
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
        totalItems={past.length}
        onPageChange={setPage}
      />

      {selectedBooking && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 560,
              maxHeight: "90vh",
              overflowY: "auto",
              backgroundColor: "var(--card-bg, #fff)",
              borderRadius: 12,
              padding: 24,
              boxShadow: "0 15px 40px rgba(0,0,0,0.22)",
            }}
          >
            {/* HEADER */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 16,
                marginBottom: 22,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--text-muted)",
                    marginBottom: 5,
                  }}
                >
                  Reservation History
                </div>

                <h3
                  style={{
                    margin: 0,
                    fontSize: 21,
                    lineHeight: 1.3,
                  }}
                >
                  {selectedBooking.facility}
                </h3>
              </div>

              {(() => {
                const selectedStatus = String(
                  selectedBooking.status || ""
                ).trim();

                const selectedDisplayStatus =
                  selectedStatus === "Approved" &&
                  selectedBooking.date < todayStr()
                    ? "Expired"
                    : selectedStatus;

                const statusStyle =
                  getStatusStyle(selectedDisplayStatus);

                return (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "5px 10px",
                      borderRadius: 999,
                      backgroundColor: statusStyle.backgroundColor,
                      border: `1px solid ${statusStyle.borderColor}`,
                      color: statusStyle.color,
                      fontSize: 11,
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {selectedDisplayStatus}
                  </span>
                );
              })()}
            </div>

            {/* SCHEDULE */}
            <div
              style={{
                padding: "14px 16px",
                marginBottom: 20,
                borderRadius: 8,
                backgroundColor: "var(--surface-bg, rgba(0,0,0,0.035))",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-muted)",
                  marginBottom: 4,
                }}
              >
                Reservation Schedule
              </div>

              <div style={{ fontSize: 15, fontWeight: 600 }}>
                {formatDisplayDate(selectedBooking.date)}

                {selectedBooking.time && (
                  <>
                    {" · "}
                    {selectedBooking.time}

                    {selectedBooking.endTime
                      ? ` – ${selectedBooking.endTime}`
                      : ""}
                  </>
                )}
              </div>
            </div>

            {/* REQUEST INFORMATION */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
                marginBottom: 20,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted)",
                    marginBottom: 4,
                  }}
                >
                  Reserved By
                </div>

                <div style={{ fontWeight: 600 }}>
                  {selectedBooking.applicant || "—"}
                </div>

                {selectedBooking.department && (
                  <div
                    style={{
                      marginTop: 2,
                      fontSize: 12,
                      color: "var(--text-muted)",
                    }}
                  >
                    {selectedBooking.department}
                  </div>
                )}
              </div>

              <div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted)",
                    marginBottom: 4,
                  }}
                >
                  Participants
                </div>

                <div style={{ fontWeight: 600 }}>
                  {selectedBooking.participants || "—"}
                </div>
              </div>
            </div>

            {/* PURPOSE */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-muted)",
                  marginBottom: 5,
                }}
              >
                Purpose
              </div>

              <div
                style={{
                  fontSize: 14,
                  lineHeight: 1.5,
                }}
              >
                {selectedBooking.purpose || "—"}
              </div>
            </div>

            {/* REMARKS */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-muted)",
                  marginBottom: 5,
                }}
              >
                Remarks
              </div>

              <div
                style={{
                  fontSize: 14,
                  lineHeight: 1.5,
                  color: selectedBooking.remarks
                    ? "inherit"
                    : "var(--text-muted)",
                }}
              >
                {selectedBooking.remarks || "No remarks provided."}
              </div>
            </div>

            {/* REJECTION REASON */}
            {selectedBooking.status === "Rejected" && (
              <div
                style={{
                  marginBottom: 22,
                  padding: "14px 16px",
                  borderRadius: 8,
                  backgroundColor: "rgba(220, 53, 69, 0.08)",
                  border: "1px solid rgba(220, 53, 69, 0.2)",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted)",
                    marginBottom: 5,
                  }}
                >
                  Reason for Rejection
                </div>

                <div
                  style={{
                    fontSize: 14,
                    lineHeight: 1.5,
                  }}
                >
                  {selectedBooking.rejectionReason ||
                    "No rejection reason was provided."}
                </div>
              </div>
            )}

            {/* ACTIVITY HISTORY */}
            <div
              style={{
                marginBottom: 22,
                padding: "14px 16px",
                borderRadius: 8,
                backgroundColor: "var(--surface-bg, rgba(0,0,0,0.035))",
                border: "1px solid var(--border-color, rgba(0,0,0,0.08))",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-muted)",
                  marginBottom: 10,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.03em",
                }}
              >
                Activity History
              </div>

              {activityLogsLoading ? (
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--text-muted)",
                  }}
                >
                  Loading activity history...
                </div>
              ) : selectedActivityLogs.length === 0 ? (
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--text-muted)",
                  }}
                >
                  No activity history available.
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  {selectedActivityLogs.map((log, index) => (
                    <div
                      key={log.id}
                      style={{
                        paddingBottom: 12,
                        borderBottom:
                          index < selectedActivityLogs.length - 1
                            ? "1px solid var(--border-color, rgba(0,0,0,0.08))"
                            : "none",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          marginBottom: 3,
                          color:
                            log.newStatus === "Rejected"
                              ? "#dc3545"
                              : log.newStatus === "Approved"
                                ? "#0a58ca"
                                : log.newStatus === "Cancelled"
                                  ? "#b02a37"
                                  : log.newStatus === "Expired"
                                    ? "#c05600"
                                    : log.newStatus === "Completed"
                                      ? "#495057"
                                      : "inherit",
                        }}
                      >
                        {log.newStatus === "Expired"
                          ? "Reservation expired"
                          : log.action === "created"
                          ? "Reservation created"
                          : log.action || "Reservation updated"}
                      </div>

                      {log.oldStatus && log.newStatus && (
                        <div
                          style={{
                            fontSize: 12,
                            color: "var(--text-muted)",
                            marginBottom: 4,
                          }}
                        >
                          {log.oldStatus} → {log.newStatus}
                        </div>
                      )}

                      {log.description && (
                        <div
                          style={{
                            fontSize: 13,
                            lineHeight: 1.5,
                            marginBottom: 4,
                          }}
                        >
                          {log.description}
                        </div>
                      )}

                      {log.remarks && (
                        <div
                          style={{
                            fontSize: 13,
                            lineHeight: 1.5,
                            marginBottom: 4,
                            color: "var(--text-muted)",
                          }}
                        >
                          <strong>Remarks:</strong> {log.remarks}
                        </div>
                      )}

                      <div
                        style={{
                          fontSize: 11,
                          color: "var(--text-muted)",
                        }}
                      >
                        {log.user?.name
                          ? `By ${log.user.name}`
                          : log.userName
                            ? `By ${log.userName}`
                            : log.user_id
                              ? `By User #${log.user_id}`
                              : "By System"}

                        {log.created_at && (
                          <>
                            {" · "}
                            {new Date(log.created_at).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* CLOSE */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                paddingTop: 16,
                borderTop:
                  "1px solid var(--border-color, rgba(0,0,0,0.08))",
              }}
            >
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}