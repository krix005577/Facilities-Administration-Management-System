import { facilityDisplayStatus, facilityReservationHistory, formatDisplayDate, formatDisplayTime, todayStr } from "./utils.js";
import FacilityStatusBadge from "./FacilityStatusBadge.jsx";

export default function FacilityDetailsModal({ facility, reservations, maintenance, onClose }) {
  if (!facility) return null;

  const today = todayStr();
  const history = facilityReservationHistory(facility, reservations);
  const equipmentList = (facility.equipment || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  // Get current active reservation (if any)
  const activeReservation = (reservations || []).find(
    (r) => r.facility === facility.name && r.status === "Approved" && r.date === today
  );

  // Get next upcoming reservation
  const nextReservation = (reservations || [])
    .filter((r) => r.facility === facility.name && r.status === "Approved" && r.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];

  // Get current active maintenance
  const activeMaintenance = (maintenance || []).find(
    (m) => m.facility === facility.name && m.status !== "Completed" && m.date >= today
  );

  // Calculate occupancy (simulated - showing number of current users if occupied)
  const currentOccupants = activeReservation ? (activeReservation.attendees || Math.floor(facility.capacity * 0.6)) : 0;

  // Get the end time of current reservation (if occupied)
  const getEndTime = () => {
    if (!activeReservation) return null;
    if (activeReservation.endTime) return activeReservation.endTime;
    // If no explicit end time, assume 2-hour default
    const [hour, minute] = (activeReservation.time || "09:00").split(":");
    const endHour = parseInt(hour) + 2;
    return `${String(endHour).padStart(2, "0")}:${minute}`;
  };

  const endTime = getEndTime();

  return (
    <div className="modal-overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <h2>{facility.name}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          {/* Facility Header with Image */}
          <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
            {facility.image ? (
              <img
                src={facility.image}
                alt={facility.name}
                style={{
                  width: 150,
                  height: 110,
                  objectFit: "cover",
                  borderRadius: 8,
                  border: "1px solid var(--border-color)",
                  flexShrink: 0,
                }}
              />
            ) : (
              <div
                style={{
                  width: 150,
                  height: 110,
                  borderRadius: 8,
                  border: "1px dashed var(--border-color)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 30,
                  color: "var(--text-muted)",
                  flexShrink: 0,
                }}
              >
                📷
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, justifyContent: "center", flex: 1 }}>
              <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>
                {facility.id} · {facility.category}
              </div>
              <FacilityStatusBadge status={facilityDisplayStatus(facility, reservations)} />
              {facility.location && (
                <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>📍 {facility.location}</div>
              )}
            </div>
          </div>

          {/* STATUS SECTION - Enhanced with detailed timing */}
          <div
            style={{
              padding: 12,
              backgroundColor: "var(--bg-secondary)",
              borderRadius: 8,
              marginBottom: 20,
              border: "1px solid var(--border-color)",
            }}
          >
            <h3 style={{ fontSize: 12.5, fontWeight: 700, margin: "0 0 12px 0", textTransform: "uppercase" }}>
              📊 Current Status
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {/* Status Badge */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}>
                  STATUS
                </div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>
                  <span
                    className={`badge-status ${
                      activeReservation
                        ? "rejected"
                        : activeMaintenance
                        ? "maintenance"
                        : "approved"
                    }`}
                  >
                    {activeReservation ? "OCCUPIED" : activeMaintenance ? "MAINTENANCE" : "AVAILABLE"}
                  </span>
                </div>
              </div>

              {/* Occupancy */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}>
                  CURRENT OCCUPANCY
                </div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>
                  {currentOccupants > 0 ? (
                    <>
                      👥 {currentOccupants} / {facility.capacity}
                    </>
                  ) : (
                    <span style={{ color: "var(--text-muted)" }}>Empty</span>
                  )}
                </div>
              </div>

              {/* If Occupied - When will be free */}
              {activeReservation && endTime && (
                <div style={{ gridColumn: "1 / -1" }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}>
                    ⏰ WILL BE FREE AT
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#d9534f",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    {formatDisplayTime(endTime)}
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      ({new Date().getHours() === parseInt(endTime.split(":")[0]) ? "in a few hours" : "later today"})
                    </span>
                  </div>
                </div>
              )}

              {/* If Available - Next Booking */}
              {!activeReservation && nextReservation && (
                <div style={{ gridColumn: "1 / -1" }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}>
                    📅 NEXT BOOKING
                  </div>
                  <div style={{ fontSize: 13 }}>
                    {formatDisplayDate(nextReservation.date)} at {formatDisplayTime(nextReservation.time)}
                  </div>
                </div>
              )}

              {/* If Available and No Bookings */}
              {!activeReservation && !nextReservation && (
                <div style={{ gridColumn: "1 / -1" }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4 }}>
                    📅 AVAILABILITY
                  </div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>No bookings scheduled</div>
                </div>
              )}
            </div>
          </div>

          {/* BASIC FACILITY INFO */}
          <div className="doc-info-grid">
            <div style={{ gridColumn: "1 / -1" }}>
              <span className="doc-info-label">Description</span>
              <span>{facility.description || "—"}</span>
            </div>
            <div>
              <span className="doc-info-label">Capacity</span>
              <span>{facility.capacity} people</span>
            </div>
            <div>
              <span className="doc-info-label">Available Hours</span>
              <span>{facility.availableHours || "—"}</span>
            </div>
            {equipmentList.length > 0 && (
              <div style={{ gridColumn: "1 / -1" }}>
                <span className="doc-info-label">Equipment</span>
                <span>{equipmentList.join(", ")}</span>
              </div>
            )}
          </div>

          {/* RESERVATION HISTORY */}
          <h3 style={{ fontSize: 12.5, fontWeight: 700, margin: "20px 0 10px", textTransform: "uppercase" }}>
            📋 Reservation History {history.length > 0 && `(${history.length})`}
          </h3>
          {history.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
              No reservations on record for this facility yet.
            </p>
          ) : (
            <div className="table-container" style={{ maxHeight: 250, overflowY: "auto" }}>
              <table className="core-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Applicant</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 10).map((r, i) => (
                    <tr key={i}>
                      <td>{formatDisplayDate(r.date)}</td>
                      <td>{formatDisplayTime(r.time)}</td>
                      <td>{r.applicant || "—"}</td>
                      <td>
                        <span className={`badge-status ${(r.status || "").toLowerCase()}`}>{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
