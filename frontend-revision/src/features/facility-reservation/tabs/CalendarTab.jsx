import { useMemo, useState } from "react";
import { formatDisplayDate, todayStr } from "../utils.js";

export default function CalendarTab({ reservations }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);

  // Filter reservations based on status
  const filteredReservations = useMemo(() => {
    return reservations
      .filter((r) => r.status !== "Rejected")
      .filter((r) => !statusFilter || r.status === statusFilter)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [reservations, statusFilter]);

  // Get reservations for a specific date
  const getReservationsForDate = (date) => {
    const dateStr = date.toISOString().split("T")[0];
    return filteredReservations.filter((r) => r.date === dateStr);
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

  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  // Get selected date reservations
  const selectedDateStr = selectedDate ? selectedDate.toISOString().split("T")[0] : null;
  const selectedReservations = selectedDate ? getReservationsForDate(selectedDate) : [];

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="card-panel">
      <h2>Reservation Calendar</h2>
      <p style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 16 }}>
        View and manage facility reservations in calendar format.
      </p>

      <div className="toolbar-row" style={{ marginBottom: 16, display: "flex", gap: 12, alignItems: "center" }}>
        <select
          className="category-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
        </select>
        <button
          onClick={handleToday}
          style={{
            padding: "8px 16px",
            backgroundColor: "var(--primary-color)",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 500
          }}
        >
          Today
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Calendar Grid */}
        <div>
          {/* Month/Year Header */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
            paddingBottom: 12,
            borderBottom: "1px solid var(--border-color)"
          }}>
            <button
              onClick={handlePrevMonth}
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--border-color)",
                padding: "8px 12px",
                borderRadius: 4,
                cursor: "pointer",
                fontSize: 14
              }}
            >
              ← Previous
            </button>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>
              {monthNames[month]} {year}
            </h3>
            <button
              onClick={handleNextMonth}
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--border-color)",
                padding: "8px 12px",
                borderRadius: 4,
                cursor: "pointer",
                fontSize: 14
              }}
            >
              Next →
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
              const isSelected = selectedDate && 
                date.getDate() === selectedDate.getDate() &&
                date.getMonth() === selectedDate.getMonth() &&
                date.getFullYear() === selectedDate.getFullYear();
              const isTodayDate = isToday(date);

              return (
                <div
                  key={date.toISOString()}
                  onClick={() => setSelectedDate(date)}
                  style={{
                    minHeight: 100,
                    padding: 8,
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
                  <div style={{
                    fontWeight: isTodayDate ? 700 : 500,
                    fontSize: 14,
                    color: isTodayDate ? "var(--primary-color)" : "var(--text-primary)",
                    marginBottom: 6
                  }}>
                    {date.getDate()}
                  </div>
                  <div style={{ flex: 1, overflow: "auto" }}>
                    {reservations.slice(0, 2).map((r, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: 11,
                          padding: "4px 6px",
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
                      </div>
                    ))}
                    {reservations.length > 2 && (
                      <div style={{
                        fontSize: 10,
                        color: "var(--text-muted)",
                        marginTop: 2
                      }}>
                        +{reservations.length - 2} more
                      </div>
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
                  {selectedReservations.map((r, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: 12,
                        border: "1px solid var(--border-color)",
                        borderRadius: 6,
                        backgroundColor: r.status === "Approved" ? "rgba(76, 175, 80, 0.05)" : "rgba(255, 152, 0, 0.05)"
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
                      <div style={{ fontSize: 13, color: "var(--text-primary)", marginBottom: 4 }}>
                        <strong>Time:</strong> {r.time}{r.endTime ? ` - ${r.endTime}` : ""}
                      </div>
                      {r.purpose && (
                        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                          <strong>Purpose:</strong> {r.purpose}
                        </div>
                      )}
                      {r.contact && (
                        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                          <strong>Contact:</strong> {r.contact}
                        </div>
                      )}
                    </div>
                  ))}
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
