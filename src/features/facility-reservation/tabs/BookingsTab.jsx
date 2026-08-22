import { useEffect, useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";

export default function BookingsTab({
  reservations,
  actions,
  isAdmin,
  onEdit,
  loading,
  onActivityLogRefresh,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [toast, setToast] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  // Keep the original array index attached to each row so Edit/Delete still
  // reference the correct entry after filtering — same trick the legacy
  // renderer used.
  const filtered = useMemo(() => {
    return reservations
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        const status = String(item.status || "").trim();

        return (
          status === "Pending" ||
          status === "Approved" ||
          status === "In Use"
        );
      })
      .filter(
        ({ item }) =>
          !statusFilter || item.status === statusFilter
      )
      .filter(
        ({ item }) =>
          !dateFilter || item.date === dateFilter
      )
      .filter(
        ({ item }) =>
          !search ||
          `${item.facility} ${item.applicant} ${
            item.department || ""
          } ${item.purpose}`
            .toLowerCase()
            .includes(search.toLowerCase())
      )
      .sort((a, b) => {
        const statusOrder = {
          Pending: 0,
          Approved: 1,
          "In Use": 2,
        };

        if (sortBy === "" || sortBy === "oldest-pending") {
          const statusDifference =
            (statusOrder[a.item.status] ?? 99) -
            (statusOrder[b.item.status] ?? 99);

          if (statusDifference !== 0) {
            return statusDifference;
          }

          const createdA = a.item.created_at
            ? new Date(a.item.created_at).getTime()
            : 0;

          const createdB = b.item.created_at
            ? new Date(b.item.created_at).getTime()
            : 0;

          return createdA - createdB;
        }

        if (sortBy === "newest-request") {
          const createdA = a.item.created_at
            ? new Date(a.item.created_at).getTime()
            : 0;

          const createdB = b.item.created_at
            ? new Date(b.item.created_at).getTime()
            : 0;

          return createdB - createdA;
        }

        if (sortBy === "soonest") {
          const dateTimeA = `${a.item.date} ${
            a.item.time || "00:00"
          }`;

          const dateTimeB = `${b.item.date} ${
            b.item.time || "00:00"
          }`;

          return dateTimeA.localeCompare(dateTimeB);
        }

        if (sortBy === "latest") {
          const dateTimeA = `${a.item.date} ${
            a.item.time || "00:00"
          }`;

          const dateTimeB = `${b.item.date} ${
            b.item.time || "00:00"
          }`;

          return dateTimeB.localeCompare(dateTimeA);
        }

        return 0;
      });
  }, [
    reservations,
    search,
    statusFilter,
    dateFilter,
    sortBy,
  ]);

const { page, totalPages, start, setPage } =
  usePager(filtered.length);
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, dateFilter, sortBy]);
  
  const visible = filtered.slice(start, start + 8);

  function formatWaitingTime(createdAt) {
    const created = new Date(createdAt);
    const now = new Date();

    const diffMs = now.getTime() - created.getTime();
    const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));

    if (diffMinutes < 60) {
      return `${diffMinutes} min`;
    }

    const diffHours = Math.floor(diffMinutes / 60);

    if (diffHours < 24) {
      return `${diffHours} hr${diffHours === 1 ? "" : "s"}`;
    }

    const diffDays = Math.floor(diffHours / 24);

    return `${diffDays} day${diffDays === 1 ? "" : "s"}`;
  }

  function formatTime(time) {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const hour = Number(hours);

    const suffix = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${minutes} ${suffix}`;
  }

  function formatDate(date) {
    if (!date) return "";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function formatReservationDateTime(date, startTime, endTime) {
    if (!date) return "";

    const formattedDate = formatDate(date);
    const formattedStart = formatTime(startTime);
    const formattedEnd = endTime
      ? formatTime(endTime)
      : "";

    return `${formattedDate} · ${formattedStart}${
      formattedEnd ? ` – ${formattedEnd}` : ""
    }`;
  }
  
    async function handleStatusChange() {
      if (!confirmAction) return;

      const { id, status } = confirmAction;

      if (status === "Rejected" && !rejectReason.trim()) {
        setToast({
          type: "error",
          message: "Please provide a reason for rejection.",
        });

        setTimeout(() => {
          setToast(null);
        }, 3000);

        return;
      }

      try {
        await actions.setStatus(
          id,
          status,
          status === "Rejected"
            ? rejectReason.trim()
            : undefined
        );

        if (onActivityLogRefresh) {
          await onActivityLogRefresh();
        }

        setToast({
          type: "success",
          message:
            status === "Approved"
              ? "Reservation approved successfully."
              : "Reservation rejected successfully.",
        });

        setConfirmAction(null);
        setRejectReason("");

        setTimeout(() => {
          setToast(null);
        }, 3000);
      } catch (error) {
        setToast({
          type: "error",
          message: "Failed to update reservation status.",
        });

        setTimeout(() => {
          setToast(null);
        }, 4000);
      }
    }

  function handleDelete(id) {
    if (window.confirm("Confirm archive of this reservation?")) {
      actions.remove(id);
    }
  }

  return (
    <div className="card-panel">
      <h2>Reservation Requests</h2>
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
          <option>In Use</option>
        </select>
        <input
          type="date"
          className="category-select"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          title="Filter by reservation date"
        />
        <select
          className="category-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          title="Sort reservations"
        >
          <option value="" disabled hidden>Sort By</option>
          <option value="oldest-pending">Oldest Pending First</option>
          <option value="newest-request">Newest Request First</option>
          <option value="soonest">Reservation Date — Soonest</option>
          <option value="latest">Reservation Date — Latest</option>
        </select>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setSearch("");
            setStatusFilter("");
            setDateFilter("");
            setSortBy("");
          }}
          disabled={!search && !statusFilter && !dateFilter && !sortBy}
        >
          Clear Filters
        </button>
      </div>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Target Space</th>
              <th>Requested By</th>
              <th style={{ textAlign: "center" }}>Date/Time</th>
              <th style={{ textAlign: "center" }}>Participants</th>
              <th style={{ textAlign: "center" }}>Status</th>
              <th style={{ textAlign: "center" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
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
                      ? "No reservations yet"
                      : "No matching reservations"}
                  </div>

                  <div
                    style={{
                      fontSize: 13,
                      color: "var(--text-muted)",
                      lineHeight: 1.5,
                    }}
                  >
                    {reservations.length === 0
                      ? "Reservations submitted by users will appear here."
                      : "Try adjusting your search or filters to find a reservation."}
                  </div>
                </td>
              </tr>
            ) : (
              visible.map(({ item, idx }) => (
                <tr
                  key={idx}
                  className={`reservation-status-row ${
                    item.status === "In Use"
                      ? "reservation-in-use-row"
                      : `reservation-${item.status.toLowerCase()}-row`
                  } ${
                    String(item.status || "").trim() === "Pending"
                      ? "reservation-row-pending"
                      : ""
                  }`}
                >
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
                    {formatReservationDateTime(
                      item.date,
                      item.time,
                      item.endTime
                    )}
                  </td>
                  <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                    {item.participants || "—"}
                  </td>
                  <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                    <span
                      className={`badge-status ${
                        item.status === "In Use" ? "in-use" : item.status.toLowerCase()
                      }`}
                    >
                      {item.status}
                    </span>

                    {item.status === "Pending" && item.created_at && (
                      <div
                        style={{
                          marginTop: 4,
                          fontSize: 11,
                          color: "var(--text-muted)",
                          textAlign: "center",
                        }}
                      >
                        {formatWaitingTime(item.created_at)} ago
                      </div>
                    )}
                  </td>
                  <td>
  {isAdmin ? (
    item.status === "Pending" ? (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 6,
          flexWrap: "wrap",
        }}
      >
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setSelectedBooking(item)}
        >
          View Details
        </button>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setSelectedBooking(null);
            setConfirmAction({
              id: item.id,
              status: "Approved",
              facility: item.facility,
              date: item.date,
              time: item.time,
              endTime: item.endTime,
            });
          }}
        >
          Approve
        </button>

        <button
          className="btn btn-danger btn-sm"
          onClick={() => {
            setRejectReason("");

            setConfirmAction({
              id: item.id,
              status: "Rejected",
              facility: item.facility,
              date: item.date,
              time: item.time,
              endTime: item.endTime,
            });
          }}
        >
          Reject
        </button>
      </div>
    ) : (
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setSelectedBooking(item)}
        >
          View Details
        </button>
      </div>
    )
  ) : (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        gap: 6,
        flexWrap: "wrap",
      }}
    >
      {String(item.status).trim().toLowerCase() === "pending" && (
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(item.id)}
        >
          Edit
        </button>
      )}

      {["pending", "approved"].includes(
        String(item.status).trim().toLowerCase()
      ) && (
        <button
          className="btn btn-danger btn-sm"
          onClick={() => setConfirmCancel(item)}
        >
          Cancel Reservation
        </button>
      )}

      {!["pending", "approved"].includes(
        String(item.status).trim().toLowerCase()
      ) && (
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setSelectedBooking(item)}
        >
          View Details
        </button>
      )}
    </div>
  )}
</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />

      {confirmAction && (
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
              maxWidth: 440,
              backgroundColor: "var(--card-bg, #fff)",
              borderRadius: 12,
              padding: 24,
              boxShadow: "0 15px 40px rgba(0,0,0,0.22)",
            }}
          >
            {/* HEADER */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  marginBottom: 5,
                }}
              >
                Reservation Action
              </div>

              <h3
                style={{
                  margin: 0,
                  fontSize: 20,
                  lineHeight: 1.3,
                }}
              >
                {confirmAction.status === "Approved"
                  ? "Approve Reservation?"
                  : "Reject Reservation?"}
              </h3>
            </div>

            {/* RESERVATION SUMMARY */}
            <div
              style={{
                padding: "14px 16px",
                marginBottom: 18,
                borderRadius: 8,
                backgroundColor:
                  "var(--surface-color, rgba(0,0,0,0.035))",
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  marginBottom: 5,
                }}
              >
                {confirmAction.facility}
              </div>

              <div
                style={{
                  fontSize: 13,
                  color: "var(--text-muted)",
                  lineHeight: 1.6,
                }}
              >
                {formatDate(confirmAction.date)}
                <br />

                <strong>
                  {formatTime(confirmAction.time)}
                  {confirmAction.endTime
                    ? ` – ${formatTime(confirmAction.endTime)}`
                    : ""}
                </strong>
              </div>
            </div>

            {/* MESSAGE */}
              <p
                style={{
                  margin: "0 0 22px",
                  fontSize: 14,
                  lineHeight: 1.5,
                  color: "var(--text-muted)",
                }}
              >
                {confirmAction.status === "Approved"
                  ? "This reservation will be marked as approved and the requester will see the updated status."
                  : "This reservation will be marked as rejected. Please provide a reason so the requester understands why the reservation was rejected."}
              </p>

              {/* REJECTION REASON */}
              {confirmAction.status === "Rejected" && (
                <div
                  style={{
                    marginBottom: 22,
                  }}
                >
                  <label
                    htmlFor="rejectionReason"
                    style={{
                      display: "block",
                      marginBottom: 7,
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--text-main)",
                    }}
                  >
                    Reason for rejection{" "}
                    <span style={{ color: "#dc3545" }}>*</span>
                  </label>

                  <textarea
                    id="rejectionReason"
                    rows={4}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Explain why this reservation is being rejected..."
                    required
                    autoFocus
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      resize: "vertical",
                      padding: "10px 12px",
                      border: "1px solid var(--border-color)",
                      borderRadius: 8,
                      backgroundColor: "var(--bg-card, #fff)",
                      color: "var(--text-main)",
                      fontFamily: "inherit",
                      fontSize: 13,
                      lineHeight: 1.5,
                    }}
                  />

                  <div
                    style={{
                      marginTop: 6,
                      fontSize: 11,
                      color: "var(--text-muted)",
                    }}
                  >
                    This reason will be visible to the requester.
                  </div>
                </div>
              )}

            {/* ACTIONS */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 8,
                paddingTop: 16,
                borderTop:
                  "1px solid var(--border-color, rgba(0,0,0,0.08))",
              }}
            >
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  confirmAction.status === "Approved"
                    ? "btn btn-primary btn-sm"
                    : "btn btn-danger btn-sm"
                }
                onClick={handleStatusChange}
                disabled={statusUpdating}
              >
                {statusUpdating
                  ? "Updating..."
                  : confirmAction.status === "Approved"
                    ? "Approve Reservation"
                    : "Reject Reservation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          style={{
            position: "fixed",
            right: 24,
            bottom: 24,
            zIndex: 1100,
            minWidth: 300,
            maxWidth: 420,
            padding: "14px 18px",
            borderRadius: 8,
            backgroundColor:
              toast.type === "success"
                ? "#198754"
                : "#dc3545",
            color: "#fff",
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          {toast.message}
        </div>
      )}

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
                  Reservation Details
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

              <div style={{ textAlign: "right" }}>
                <span
                  className={`badge-status ${selectedBooking.status.toLowerCase()}`}
                >
                  {selectedBooking.status}
                </span>

                {selectedBooking.status === "Pending" &&
                  selectedBooking.created_at && (
                    <div
                      style={{
                        marginTop: 5,
                        fontSize: 11,
                        color: "var(--text-muted)",
                      }}
                    >
                      {formatWaitingTime(selectedBooking.created_at)} ago
                    </div>
                  )}
              </div>
            </div>

            {/* DATE & TIME */}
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
                {formatReservationDateTime(
                  selectedBooking.date,
                  selectedBooking.time,
                  selectedBooking.endTime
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
                  Requested By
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
            <div style={{ marginBottom: 22 }}>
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

            {/* ACTIVITY HISTORY */}
            {selectedBooking.activityLogs &&
              selectedBooking.activityLogs.length > 0 && (
                <div style={{ marginBottom: 22 }}>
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

                  <div
                    style={{
                      border: "1px solid var(--border-color, rgba(0,0,0,0.08))",
                      borderRadius: 8,
                      overflow: "hidden",
                    }}
                  >
                    {selectedBooking.activityLogs.map((log, index) => (
                      <div
                        key={log.id}
                        style={{
                          padding: "12px 14px",
                          borderBottom:
                            index < selectedBooking.activityLogs.length - 1
                              ? "1px solid var(--border-color, rgba(0,0,0,0.08))"
                              : "none",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            gap: 12,
                          }}
                        >
                          <div>
                            <div
                              style={{
                                fontSize: 13,
                                fontWeight: 600,
                                marginBottom: 3,
                              }}
                            >
                              {log.action}
                            </div>

                            <div
                              style={{
                                fontSize: 12,
                                color: "var(--text-muted)",
                              }}
                            >
                              {log.userName}
                            </div>
                          </div>

                          {log.createdAt && (
                            <div
                              style={{
                                fontSize: 11,
                                color: "var(--text-muted)",
                                textAlign: "right",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {new Date(log.createdAt).toLocaleString("en-US", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                            </div>
                          )}
                        </div>

                        {log.description && (
                          <div
                            style={{
                              marginTop: 7,
                              fontSize: 12,
                              lineHeight: 1.5,
                              color: "var(--text-muted)",
                            }}
                          >
                            {log.description}
                          </div>
                        )}

                        {log.remarks && (
                          <div
                            style={{
                              marginTop: 7,
                              padding: "8px 10px",
                              borderRadius: 6,
                              backgroundColor: "rgba(220, 53, 69, 0.06)",
                              fontSize: 12,
                              lineHeight: 1.5,
                            }}
                          >
                            <strong>Reason:</strong> {log.remarks}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {selectedBooking.status === "Rejected" &&
              selectedBooking.rejectionReason && (
                <div
                  style={{
                    marginBottom: 22,
                    padding: "14px 16px",
                    borderRadius: 8,
                    border: "1px solid rgba(220, 53, 69, 0.25)",
                    backgroundColor: "rgba(220, 53, 69, 0.08)",
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      color: "#dc3545",
                      marginBottom: 5,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.03em",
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
                    {selectedBooking.rejectionReason}
                  </div>
                </div>
              )}

            {/* ACTIONS */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                gap: 8,
                paddingTop: 16,
                borderTop: "1px solid var(--border-color, rgba(0,0,0,0.08))",
              }}
            >
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>

              {isAdmin && selectedBooking.status === "Pending" && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSelectedBooking(null);
                      setRejectReason("");

                      setConfirmAction({
                        id: selectedBooking.id,
                        status: "Rejected",
                        facility: selectedBooking.facility,
                        date: selectedBooking.date,
                        time: selectedBooking.time,
                        endTime: selectedBooking.endTime,
                      });
                    }}
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setSelectedBooking(null);
                      setConfirmAction({
                        id: selectedBooking.id,
                        status: "Approved",
                        facility: selectedBooking.facility,
                        date: selectedBooking.date,
                        time: selectedBooking.time,
                        endTime: selectedBooking.endTime,
                      });
                    }}
                  >
                    Approve
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
