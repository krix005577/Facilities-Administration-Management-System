import { useMemo, useState } from "react";
import { formatDisplayDate, todayStr } from "../utils.js";

function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function hasConflict(reservation, dateReservations) {
  return dateReservations.some((other) => {
    if (other.id === reservation.id) return false;

    if (other.facility !== reservation.facility) return false;
    if (other.date !== reservation.date) return false;

    return timesOverlap(
      reservation.time,
      reservation.endTime,
      other.time,
      other.endTime
    );
  });
}

function timesOverlap(startA, endA, startB, endB) {
  if (!startA || !startB) return false;

  const aStart = startA;
  const aEnd = endA || startA;
  const bStart = startB;
  const bEnd = endB || startB;

  return aStart < bEnd && bStart < aEnd;
}

export default function CalendarTab({ reservations, actions, onEdit }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [statusFilter, setStatusFilter] = useState("");
  const [facilityFilter, setFacilityFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const facilityOptions = useMemo(() => {
    return [...new Set(
      reservations
        .map((r) => r.facility)
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));
  }, [reservations]);
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Filter reservations based on status
  const filteredReservations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return reservations
      .filter((r) => r.status !== "Rejected")
      .filter((r) => !statusFilter || r.status === statusFilter)
      .filter((r) => !facilityFilter || r.facility === facilityFilter)
      .filter((r) => {
        if (!query) return true;

        return [
          r.id,
          r.facility,
          r.applicant,
          r.department,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          );
      })
      .sort((a, b) =>
        (a.date + a.time).localeCompare(b.date + b.time)
      );
  }, [reservations, statusFilter, facilityFilter, searchQuery]);

  // Get reservations for a specific date
  const getReservationsForDate = (date) => {
    const dateStr = toLocalDateString(date);
    return filteredReservations.filter((r) => r.date === dateStr);
  };

  const hasConflict = (reservation, dateReservations) => {
    return dateReservations.some((other) => {
      if (other.id === reservation.id) return false;

      if (other.facility !== reservation.facility) return false;
      if (other.date !== reservation.date) return false;

      return timesOverlap(
        reservation.time,
        reservation.endTime,
        other.time,
        other.endTime
      );
    });
  };

  // Get current month/year data
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // Create array of dates for the calendar
  const calendarDays = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(new Date(year, month, i));
  }

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDate(null);
  };

  const handleMonthChange = (e) => {
    const newMonth = Number(e.target.value);

    setCurrentDate(new Date(year, newMonth, 1));
    setSelectedDate(null);
  };

  const handleYearChange = (e) => {
    const newYear = Number(e.target.value);

    setCurrentDate(new Date(newYear, month, 1));
    setSelectedDate(null);
  };

  const handleToday = () => {
    const today = new Date();

    setCurrentDate(today);
    setSelectedDate(today);
  };

  const currentYear = new Date().getFullYear();

  const yearOptions = Array.from(
    { length: 11 },
    (_, index) => currentYear - 5 + index
  );

  // Get selected date reservations
  // const selectedDateStr = selectedDate ? selectedDate.toISOString().split("T")[0] : null; will check
  const selectedReservations = selectedDate ? getReservationsForDate(selectedDate) : [];

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };


  return (
    <div className="card-panel">
      <h2>Reservation Calendar</h2>
      <p style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 16 }}>
        View and manage facility reservations in calendar format.
      </p>

      <div
        className="toolbar-row"
        style={{
          marginBottom: 16,
          display: "flex",
          gap: 12,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div
          className="search-box"
          style={{
            flex: "1 1 280px",
            maxWidth: 420,
          }}
        >
          <input
            type="text"
            placeholder="Search facility, applicant, department, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="category-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
        </select>
        <select
          className="category-select"
          value={facilityFilter}
          onChange={(e) => setFacilityFilter(e.target.value)}
        >
          <option value="">All Facilities</option>

          {facilityOptions.map((facility) => (
            <option key={facility} value={facility}>
              {facility}
            </option>
          ))}
        </select>
      </div>

      {(searchQuery || statusFilter || facilityFilter) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 16,
            fontSize: 12,
            color: "var(--text-muted)",
          }}
        >
          <span>
            Showing {filteredReservations.length} matching reservation
            {filteredReservations.length !== 1 ? "s" : ""}
          </span>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("");
              setFacilityFilter("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      <div
        className="reservation-calendar-layout"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          gap: 24,
        }}
      >
        {/* Calendar Grid */}
        <div>
          {/* Month / Year Navigation */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginBottom: 20,
              paddingBottom: 12,
              borderBottom: "1px solid var(--border-color)",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={handlePrevMonth}
              title="Previous month"
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--border-color)",
                padding: "8px 12px",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 18,
                lineHeight: 1,
              }}
            >
              ‹
            </button>

            <select
              value={month}
              onChange={handleMonthChange}
              aria-label="Select month"
              style={{
                border: "1px solid var(--border-color)",
                borderRadius: 6,
                padding: "8px 12px",
                fontSize: 15,
                fontWeight: 600,
                background: "var(--surface-color, white)",
                cursor: "pointer",
              }}
            >
              {monthNames.map((name, index) => (
                <option key={name} value={index}>
                  {name}
                </option>
              ))}
            </select>

            <select
              value={year}
              onChange={handleYearChange}
              aria-label="Select year"
              style={{
                border: "1px solid var(--border-color)",
                borderRadius: 6,
                padding: "8px 12px",
                fontSize: 15,
                fontWeight: 600,
                background: "var(--surface-color, white)",
                cursor: "pointer",
              }}
            >
              {yearOptions.map((optionYear) => (
                <option key={optionYear} value={optionYear}>
                  {optionYear}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleNextMonth}
              title="Next month"
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--border-color)",
                padding: "8px 12px",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 18,
                lineHeight: 1,
              }}
            >
              ›
            </button>

            <button
              type="button"
              onClick={handleToday}
              className="btn btn-primary btn-sm"
              style={{ marginLeft: 4 }}
            >
              Today
            </button>
          </div>

          {/* Day names */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 4,
            marginBottom: 8
          }}>
            {dayNames.map((day) => (
              <div
                key={day}
                style={{
                  textAlign: "center",
                  fontWeight: 600,
                  fontSize: 12,
                  color: "var(--text-muted)",
                  padding: "8px 4px"
                }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 4
          }}>
            {calendarDays.map((date, idx) => {
              if (!date) {
                return <div key={`empty-${idx}`} style={{ minHeight: 100 }} />;
              }

              const reservations = getReservationsForDate(date);
              const reservationCount = reservations.length;

              const isSelected = selectedDate && 
                date.getDate() === selectedDate.getDate() &&
                date.getMonth() === selectedDate.getMonth() &&
                date.getFullYear() === selectedDate.getFullYear();
              const isTodayDate = isToday(date);

              return (
                <div
                  key={date.toISOString()}
                  onClick={() => setSelectedDate(date)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedDate(date);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View reservations for ${date.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}`}
                  style={{
                    minHeight: 100,
                    padding: 8,
                    minWidth: 0,
                    overflow: "hidden",
                    border: isSelected ? "2px solid var(--primary-color)" : "1px solid var(--border-color)",
                    borderRadius: 6,
                    backgroundColor: isSelected ? "rgba(var(--primary-rgb), 0.05)" : isTodayDate ? "rgba(76, 175, 80, 0.05)" : "transparent",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "flex",
                    flexDirection: "column"
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = "rgba(0,0,0,0.02)";
                      e.currentTarget.style.borderColor = "var(--primary-color)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = isTodayDate ? "rgba(76, 175, 80, 0.05)" : "transparent";
                      e.currentTarget.style.borderColor = "var(--border-color)";
                    }
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 6,
                    }}
                  >
                    <div
                      style={{
                        fontWeight: isTodayDate ? 700 : 500,
                        fontSize: 14,
                        color: isTodayDate
                          ? "var(--primary-color)"
                          : "var(--text-primary)",
                      }}
                    >
                      {date.getDate()}
                    </div>

                    {reservationCount > 0 && (
                      <span
                        style={{
                          fontSize: 10,
                          padding: "2px 6px",
                          borderRadius: 10,
                          backgroundColor: "var(--primary-color)",
                          color: "white",
                          fontWeight: 600,
                        }}
                      >
                        {reservationCount}
                      </span>
                    )}
                  </div>
                  <div style={{ flex: 1, overflow: "auto" }}>
                    {reservations.slice(0, 2).map((r, i) => {
                      const conflict = hasConflict(r, reservations);

                      return (
                        <div
                          key={i}
                          style={{
                          fontSize: 11,
                          padding: "4px 6px",
                          maxWidth: "100%",
                          marginBottom: 2,
                          borderRadius: 3,
                          backgroundColor: r.status === "Approved" ? "rgba(76, 175, 80, 0.15)" : "rgba(255, 152, 0, 0.15)",
                          color: r.status === "Approved" ? "rgb(56, 142, 60)" : "rgb(230, 124, 0)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          fontWeight: 500
                        }}
                        title={`${r.facility} - ${r.time}`}
                      >
                        {r.facility}
                        {conflict && (
                          <span
                            style={{
                              marginLeft: 4,
                              fontSize: 9,
                              fontWeight: 700,
                              color: "#dc3545",
                            }}
                          >
                            ⚠ Conflict
                          </span>
                        )}
                      </div>
                        );
                    })}
                    {reservations.length > 2 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDate(date);
                        }}
                        style={{
                          border: "none",
                          background: "transparent",
                          padding: 0,
                          marginTop: 2,
                          fontSize: 10,
                          color: "var(--primary-color)",
                          cursor: "pointer",
                          fontWeight: 600,
                          textAlign: "left",
                        }}
                      >
                        +{reservations.length - 2} more
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Details Panel */}
        <div style={{
          borderLeft: "1px solid var(--border-color)",
          paddingLeft: 24
        }}>
          {selectedDate ? (
            <>
              <h3 style={{ margin: "0 0 8px 0", fontSize: 16, fontWeight: 600 }}>
                {selectedDate.toLocaleDateString("en-US", { 
                  weekday: "long", 
                  year: "numeric", 
                  month: "long", 
                  day: "numeric" 
                })}
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 20 }}>
                {selectedReservations.length} {selectedReservations.length === 1 ? "reservation" : "reservations"}
              </p>

              {selectedReservations.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>
                  No reservations on this date.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {selectedReservations.map((r, idx) => {
                    const conflict = hasConflict(r, selectedReservations);

                    return (
                    <div
                      key={idx}
                      style={{
                        padding: 12,
                        borderRadius: 6,
                        border: conflict
                          ? "1px solid #dc3545"
                          : "1px solid var(--border-color)",
                        backgroundColor: conflict
                          ? "rgba(220, 53, 69, 0.15)"
                          : r.status === "Approved"
                            ? "rgba(76, 175, 80, 0.15)"
                            : "rgba(255, 152, 0, 0.15)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 8 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>
                          {r.facility}
                        </div>
                        <span className={`badge-status ${r.status.toLowerCase()}`} style={{ fontSize: 11 }}>
                          {r.status}
                        </span>
                      </div>
                      <div style={{ display: "grid", gap: 6, fontSize: 12, color: "var(--text-muted)" }}>
                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Reservation ID:</strong>{" "}
                        #{r.id}
                      </div>

                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Requested By:</strong>{" "}
                        {r.applicant || "N/A"}
                      </div>

                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Department:</strong>{" "}
                        {r.department || "N/A"}
                      </div>

                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Facility:</strong>{" "}
                        {r.facility || "N/A"}
                      </div>

                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Date:</strong>{" "}
                        {r.date || "N/A"}
                      </div>

                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Time:</strong>{" "}
                        {r.time || "N/A"}{r.endTime ? ` - ${r.endTime}` : ""}
                      </div>

                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Participants:</strong>{" "}
                        {r.participants || "N/A"}
                      </div>

                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Purpose:</strong>{" "}
                        {r.purpose || "N/A"}
                      </div>

                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Remarks:</strong>{" "}
                        {r.remarks || "None"}
                      </div>

                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>Status:</strong>{" "}
                        {r.status || "Pending"}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                          marginTop: 14,
                          paddingTop: 12,
                          borderTop: "1px solid var(--border-color)",
                        }}
                      >
                        {r.status === "Pending" && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onEdit(r.id)}
                          >
                            Edit
                          </button>
                        )}

                        {(r.status === "Pending" || r.status === "Approved") && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={async () => {
                              const confirmed = window.confirm(
                                `Cancel reservation for ${r.facility} on ${r.date}?`
                              );

                              if (confirmed) {
                                try {
                                  await actions.remove(r.id);
                                } catch (error) {
                                  // The error message is already handled in useReservations.js
                                }
                              }
                            }}
                          >
                            Cancel Reservation
                          </button>
                        )}

                        {!["Pending", "Approved"].includes(r.status) && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSelectedReservation(r)}
                          >
                            View Details
                          </button>
                        )}
                      </div>
                    </div>
                    </div>
                  );
                })}
                </div>
              )}
            </>
          ) : (
            <p style={{ color: "var(--text-muted)", fontStyle: "italic", marginTop: 40 }}>
              Select a date to view reservations
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
