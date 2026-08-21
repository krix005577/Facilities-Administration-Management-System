import { useMemo, useState } from "react";

function toLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


function timesOverlap(startA, endA, startB, endB) {
  if (!startA || !startB) return false;

  const aStart = startA;
  const aEnd = endA || startA;
  const bStart = startB;
  const bEnd = endB || startB;

  return aStart < bEnd && bStart < aEnd;
}

function hasReservationConflict(reservation, dateReservations) {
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

/*
|--------------------------------------------------------------------------
| Reservation Status Styling
|--------------------------------------------------------------------------
| Keep all calendar status colors centralized so the calendar remains
| visually consistent with the rest of the reservation module.
*/
function getStatusStyle(status) {
  switch (status) {
    case "Pending":
      return {
        backgroundColor: "rgba(255, 193, 7, 0.16)",
        borderColor: "rgba(255, 193, 7, 0.55)",
        color: "#9a6700",
      };

    case "Approved":
      return {
        backgroundColor: "rgba(13, 110, 253, 0.14)",
        borderColor: "rgba(13, 110, 253, 0.45)",
        color: "#0a58ca",
      };

    case "In Use":
      return {
        backgroundColor: "rgba(25, 135, 84, 0.18)",
        borderColor: "rgba(25, 135, 84, 0.55)",
        color: "#146c43",
      };

    case "Completed":
      return {
        backgroundColor: "rgba(108, 117, 125, 0.14)",
        borderColor: "rgba(108, 117, 125, 0.45)",
        color: "#495057",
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

function getStatusLabel(status) {
  switch (status) {
    case "Pending":
      return "Pending";

    case "Approved":
      return "Approved";

    case "In Use":
      return "In Use";

    case "Completed":
      return "Completed";

    case "Cancelled":
      return "Cancelled";

    case "Expired":
      return "Expired";

    default:
      return status || "Unknown";
  }
}

export default function CalendarTab({ reservations, actions, onEdit }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [statusFilter, setStatusFilter] = useState("");
  const [facilityFilter, setFacilityFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    () => new Date()
  );

  const facilityOptions = useMemo(() => {
    return [
      ...new Set(
        reservations
          .map((r) => r.facility)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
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

  /*
  |--------------------------------------------------------------------------
  | Calendar Filters
  |--------------------------------------------------------------------------
  | Rejected reservations are intentionally excluded because they are not
  | actual scheduled reservations.
  |
  | Calendar statuses:
  | Pending / Approved / In Use / Completed / Cancelled
  */
  const filteredReservations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return reservations
      .filter((r) => r.status !== "Rejected")
      .filter(
        (r) =>
          !statusFilter ||
          r.status === statusFilter
      )
      .filter(
        (r) =>
          !facilityFilter ||
          r.facility === facilityFilter
      )
      .filter((r) => {
        if (!query) return true;

        return [
          r.id,
          r.facility,
          r.applicant,
          r.department,
          r.purpose,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value)
              .toLowerCase()
              .includes(query)
          );
      })
      .sort((a, b) =>
        `${a.date}${a.time}`.localeCompare(
          `${b.date}${b.time}`
        )
      );
  }, [
    reservations,
    statusFilter,
    facilityFilter,
    searchQuery,
  ]);

  const getReservationsForDate = (date) => {
    const dateStr = toLocalDateString(date);

    return filteredReservations.filter(
      (r) => r.date === dateStr
    );
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;

  const monthReservations = reservations.filter(
    (reservation) =>
      reservation.status !== "Rejected" &&
      reservation.date?.startsWith(monthPrefix)
  );

  const monthSummary = {
    total: monthReservations.length,
    pending: monthReservations.filter(
      (reservation) => reservation.status === "Pending"
    ).length,
    confirmed: monthReservations.filter((reservation) =>
      ["Approved", "In Use"].includes(reservation.status)
    ).length,
    completed: monthReservations.filter(
      (reservation) => reservation.status === "Completed"
    ).length,
  };

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const calendarDays = [];

  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(
      new Date(year, month, i)
    );
  }

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(year, month - 1, 1)
    );
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(year, month + 1, 1)
    );
    setSelectedDate(null);
  };

  const handleMonthChange = (e) => {
    const newMonth = Number(e.target.value);

    setCurrentDate(
      new Date(year, newMonth, 1)
    );
    setSelectedDate(null);
  };

  const handleYearChange = (e) => {
    const newYear = Number(e.target.value);

    setCurrentDate(
      new Date(newYear, month, 1)
    );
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
    (_, index) =>
      currentYear - 5 + index
  );

  const selectedReservations = selectedDate
    ? getReservationsForDate(selectedDate)
    : [];

  const isToday = (date) => {
    const today = new Date();

    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const statusOptions = [
    "Pending",
    "Approved",
    "In Use",
    "Completed",
    "Cancelled",
    "Expired",
  ];

  return (
    <div className="card-panel">
      <h2>Reservation Calendar</h2>

      <p
        style={{
          color: "var(--text-muted)",
          fontSize: 12,
          marginBottom: 16,
        }}
      >
        View and monitor facility reservations,
        utilization, and reservation status.
      </p>

      <div className="calendar-summary-grid">
        <div className="calendar-summary-card">
          <span>Total Reservations</span>
          <strong>{monthSummary.total}</strong>
          <small>{monthNames[month]} {year}</small>
        </div>

        <div className="calendar-summary-card is-pending">
          <span>Awaiting Approval</span>
          <strong>{monthSummary.pending}</strong>
          <small>Pending requests</small>
        </div>

        <div className="calendar-summary-card is-confirmed">
          <span>Confirmed</span>
          <strong>{monthSummary.confirmed}</strong>
          <small>Approved or in use</small>
        </div>

        <div className="calendar-summary-card is-completed">
          <span>Completed</span>
          <strong>{monthSummary.completed}</strong>
          <small>Finished reservations</small>
        </div>
      </div>

      {/* FILTERS */}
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
            onChange={(e) =>
              setSearchQuery(e.target.value)
            }
          />
        </div>

        <div
          style={{
            position: "relative",
            minWidth: 170,
          }}
        >
          <select
            className="category-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by reservation status"
            style={{
              width: "100%",
              paddingLeft: statusFilter ? 30 : 12,
            }}
          >
            <option value="">All Statuses</option>

            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          {statusFilter && (
            <span
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor:
                  getStatusStyle(statusFilter).color,
                pointerEvents: "none",
              }}
            />
          )}
        </div>

        <select
          className="category-select"
          value={facilityFilter}
          onChange={(e) =>
            setFacilityFilter(e.target.value)
          }
          aria-label="Filter by facility"
        >
          <option value="">
            All Facilities
          </option>

          {facilityOptions.map((facility) => (
            <option
              key={facility}
              value={facility}
            >
              {facility}
            </option>
          ))}
        </select>
      </div>

      {/* STATUS LEGEND */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 10,
          marginBottom: 18,
          padding: "10px 12px",
          borderRadius: 8,
          border:
            "1px solid var(--border-color)",
          backgroundColor:
            "var(--surface-color, rgba(0,0,0,0.015))",
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: "var(--text-muted)",
            marginRight: 4,
            textTransform: "uppercase",
            letterSpacing: "0.03em",
          }}
        >
          Status
        </span>

        {[
          "Pending",
          "Approved",
          "In Use",
          "Completed",
          "Cancelled",
          "Expired",
        ].map((status) => {
          const style = getStatusStyle(status);
          const isActive = statusFilter === status;

          return (
            <button
              key={status}
              type="button"
              onClick={() =>
                setStatusFilter(
                  isActive ? "" : status
                )
              }
              aria-pressed={isActive}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "5px 8px",
                borderRadius: 6,
                border: isActive
                  ? `1px solid ${style.borderColor}`
                  : "1px solid transparent",
                backgroundColor: isActive
                  ? style.backgroundColor
                  : "transparent",
                color: style.color,
                fontSize: 11,
                fontWeight: isActive ? 700 : 500,
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  backgroundColor: style.color,
                  display: "inline-block",
                  flexShrink: 0,
                }}
              />

              {getStatusLabel(status)}
            </button>
          );
        })}
      </div>

      {/* ACTIVE FILTER MESSAGE */}
      {(searchQuery ||
        statusFilter ||
        facilityFilter) && (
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
            Showing{" "}
            {filteredReservations.length}{" "}
            matching reservation
            {filteredReservations.length !== 1
              ? "s"
              : ""}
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
          gridTemplateColumns:
            "minmax(0, 1fr) minmax(0, 1fr)",
          gap: 24,
        }}
      >
        {/* CALENDAR */}
        <div>
          {/* MONTH NAVIGATION */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginBottom: 20,
              paddingBottom: 12,
              borderBottom:
                "1px solid var(--border-color)",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={handlePrevMonth}
              title="Previous month"
              style={{
                backgroundColor: "transparent",
                border:
                  "1px solid var(--border-color)",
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
                border:
                  "1px solid var(--border-color)",
                borderRadius: 6,
                padding: "8px 12px",
                fontSize: 15,
                fontWeight: 600,
                background:
                  "var(--surface-color, white)",
                cursor: "pointer",
              }}
            >
              {monthNames.map(
                (name, index) => (
                  <option
                    key={name}
                    value={index}
                  >
                    {name}
                  </option>
                )
              )}
            </select>

            <select
              value={year}
              onChange={handleYearChange}
              aria-label="Select year"
              style={{
                border:
                  "1px solid var(--border-color)",
                borderRadius: 6,
                padding: "8px 12px",
                fontSize: 15,
                fontWeight: 600,
                background:
                  "var(--surface-color, white)",
                cursor: "pointer",
              }}
            >
              {yearOptions.map(
                (optionYear) => (
                  <option
                    key={optionYear}
                    value={optionYear}
                  >
                    {optionYear}
                  </option>
                )
              )}
            </select>

            <button
              type="button"
              onClick={handleNextMonth}
              title="Next month"
              style={{
                backgroundColor: "transparent",
                border:
                  "1px solid var(--border-color)",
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

          {/* DAY NAMES */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(7, 1fr)",
              gap: 4,
              marginBottom: 8,
            }}
          >
            {dayNames.map((day) => (
              <div
                key={day}
                style={{
                  textAlign: "center",
                  fontWeight: 600,
                  fontSize: 12,
                  color:
                    "var(--text-muted)",
                  padding: "8px 4px",
                }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* CALENDAR DAYS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(7, 1fr)",
              gap: 4,
            }}
          >
            {calendarDays.map(
              (date, idx) => {
                if (!date) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      style={{
                        minHeight: 100,
                      }}
                    />
                  );
                }

                const dateReservations =
                  getReservationsForDate(
                    date
                  );

                const reservationCount =
                  dateReservations.length;

                const isSelected =
                  selectedDate &&
                  date.getDate() ===
                    selectedDate.getDate() &&
                  date.getMonth() ===
                    selectedDate.getMonth() &&
                  date.getFullYear() ===
                    selectedDate.getFullYear();

                const isTodayDate =
                  isToday(date);

                return (
                  <div
                    key={date.toISOString()}
                    onClick={() =>
                      setSelectedDate(date)
                    }
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" ||
                        e.key === " "
                      ) {
                        e.preventDefault();
                        setSelectedDate(
                          date
                        );
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`View reservations for ${date.toLocaleDateString(
                      "en-US",
                      {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      }
                    )}`}
                    style={{
                      minHeight: 100,
                      padding: 8,
                      minWidth: 0,
                      overflow: "hidden",
                      border: isSelected
                        ? "2px solid var(--primary-color)"
                        : "1px solid var(--border-color)",
                      borderRadius: 6,
                      backgroundColor:
                        isSelected
                          ? "rgba(var(--primary-rgb), 0.05)"
                          : isTodayDate
                          ? "rgba(76, 175, 80, 0.05)"
                          : "transparent",
                      cursor: "pointer",
                      transition:
                        "all 0.2s",
                      display: "flex",
                      flexDirection:
                        "column",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor =
                          "rgba(0,0,0,0.02)";
                        e.currentTarget.style.borderColor =
                          "var(--primary-color)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor =
                          isTodayDate
                            ? "rgba(76, 175, 80, 0.05)"
                            : "transparent";

                        e.currentTarget.style.borderColor =
                          "var(--border-color)";
                      }
                    }}
                  >
                    {/* DATE HEADER */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent:
                          "space-between",
                        alignItems:
                          "center",
                        marginBottom: 6,
                      }}
                    >
                      <div
                        style={{
                          fontWeight:
                            isTodayDate
                              ? 700
                              : 500,
                          fontSize: 14,
                          color:
                            isTodayDate
                              ? "var(--primary-color)"
                              : "var(--text-primary)",
                        }}
                      >
                        {date.getDate()}
                      </div>

                      {reservationCount >
                        0 && (
                        <span
                          style={{
                            fontSize: 10,
                            padding:
                              "2px 6px",
                            borderRadius: 10,
                            backgroundColor:
                              "var(--primary-color)",
                            color: "white",
                            fontWeight: 600,
                          }}
                        >
                          {reservationCount}
                        </span>
                      )}
                    </div>

                    {/* RESERVATION EVENTS */}
                    <div
                      style={{
                        flex: 1,
                        overflow: "auto",
                      }}
                    >
                      {dateReservations
                        .slice(0, 2)
                        .map((r) => {
                          const conflict =
                            hasReservationConflict(
                              r,
                              dateReservations
                            );

                          const statusStyle =
                            getStatusStyle(
                              r.status
                            );

                          return (
                            <div
                              key={r.id}
                              style={{
                                fontSize: 11,
                                padding:
                                  "4px 6px",
                                maxWidth:
                                  "100%",
                                marginBottom: 3,
                                borderRadius: 4,
                                backgroundColor:
                                  statusStyle.backgroundColor,
                                border:
                                  `1px solid ${statusStyle.borderColor}`,
                                color:
                                  statusStyle.color,
                                whiteSpace:
                                  "nowrap",
                                overflow:
                                  "hidden",
                                textOverflow:
                                  "ellipsis",
                                fontWeight:
                                  r.status ===
                                  "In Use"
                                    ? 700
                                    : 500,
                              }}
                              title={`${r.facility} • ${r.time} - ${r.endTime || ""} • ${r.status}`}
                            >
                              {r.time
                                ? `${String(r.time).slice(0, 5)} · `
                                : ""}
                              {r.facility}

                              {conflict && (
                                <span
                                  style={{
                                    marginLeft: 4,
                                    fontSize: 9,
                                    fontWeight: 700,
                                    color:
                                      "#dc3545",
                                  }}
                                >
                                  ⚠
                                </span>
                              )}
                            </div>
                          );
                        })}

                      {dateReservations.length >
                        2 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDate(
                              date
                            );
                          }}
                          style={{
                            border: "none",
                            background:
                              "transparent",
                            padding: 0,
                            marginTop: 2,
                            fontSize: 10,
                            color:
                              "var(--primary-color)",
                            cursor:
                              "pointer",
                            fontWeight: 600,
                            textAlign:
                              "left",
                          }}
                        >
                          +
                          {dateReservations.length -
                            2}{" "}
                          more
                        </button>
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>

        {/* DETAILS PANEL */}
        <div
          style={{
            borderLeft:
              "1px solid var(--border-color)",
            paddingLeft: 24,
          }}
        >
          {selectedDate ? (
            <>
              <h3
                style={{
                  margin:
                    "0 0 8px 0",
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                {selectedDate.toLocaleDateString(
                  "en-US",
                  {
                    weekday:
                      "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }
                )}
              </h3>

              <p
                style={{
                  color:
                    "var(--text-muted)",
                  fontSize: 12,
                  marginBottom: 20,
                }}
              >
                {
                  selectedReservations.length
                }{" "}
                {selectedReservations.length ===
                1
                  ? "reservation"
                  : "reservations"}
              </p>

              {selectedReservations.length ===
              0 ? (
              <p
                style={{
                  color: "var(--text-muted)",
                  fontStyle: "italic",
                }}
              >
                {isToday(selectedDate)
                  ? "No reservations scheduled for today."
                  : "No reservations scheduled for this date."}
              </p>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection:
                      "column",
                    gap: 12,
                  }}
                >
                  {selectedReservations.map(
                    (r) => {
                      const conflict =
                        hasReservationConflict(
                          r,
                          selectedReservations
                        );

                      const statusStyle =
                        getStatusStyle(
                          r.status
                        );

                      return (
                        <div
                          key={r.id}
                          style={{
                            padding: 12,
                            borderRadius: 8,
                            border:
                              conflict
                                ? "1px solid #dc3545"
                                : `1px solid ${statusStyle.borderColor}`,
                            backgroundColor:
                              conflict
                                ? "rgba(220, 53, 69, 0.10)"
                                : statusStyle.backgroundColor,
                          }}
                        >
                          {/* HEADER */}
                          <div
                            style={{
                              display:
                                "flex",
                              justifyContent:
                                "space-between",
                              alignItems:
                                "flex-start",
                              gap: 10,
                              marginBottom:
                                10,
                            }}
                          >
                            <div
                              style={{
                                fontWeight:
                                  600,
                                fontSize:
                                  14,
                              }}
                            >
                              {r.facility}
                            </div>

                            <span
                              style={{
                                display:
                                  "inline-flex",
                                alignItems:
                                  "center",
                                gap: 5,
                                padding:
                                  "4px 8px",
                                borderRadius:
                                  999,
                                backgroundColor:
                                  statusStyle.backgroundColor,
                                border:
                                  `1px solid ${statusStyle.borderColor}`,
                                color:
                                  statusStyle.color,
                                fontSize:
                                  10,
                                fontWeight:
                                  700,
                                whiteSpace:
                                  "nowrap",
                              }}
                            >
                              {getStatusLabel(
                                r.status
                              )}
                            </span>
                          </div>

                          {/* INFORMATION */}
                          <div
                            style={{
                              display:
                                "grid",
                              gap: 6,
                              fontSize:
                                12,
                              color:
                                "var(--text-muted)",
                            }}
                          >
                            <div>
                              <strong
                                style={{
                                  color:
                                    "var(--text-primary)",
                                }}
                              >
                                Reservation ID:
                              </strong>{" "}
                              #{r.id}
                            </div>

                            <div>
                              <strong
                                style={{
                                  color:
                                    "var(--text-primary)",
                                }}
                              >
                                Requested By:
                              </strong>{" "}
                              {r.applicant ||
                                "N/A"}
                            </div>

                            <div>
                              <strong
                                style={{
                                  color:
                                    "var(--text-primary)",
                                }}
                              >
                                Department:
                              </strong>{" "}
                              {r.department ||
                                "N/A"}
                            </div>

                            <div>
                              <strong
                                style={{
                                  color:
                                    "var(--text-primary)",
                                }}
                              >
                                Facility:
                              </strong>{" "}
                              {r.facility ||
                                "N/A"}
                            </div>

                            <div>
                              <strong
                                style={{
                                  color:
                                    "var(--text-primary)",
                                }}
                              >
                                Date:
                              </strong>{" "}
                              {r.date ||
                                "N/A"}
                            </div>

                            <div>
                              <strong
                                style={{
                                  color:
                                    "var(--text-primary)",
                                }}
                              >
                                Time:
                              </strong>{" "}
                              {r.time ||
                                "N/A"}
                              {r.endTime
                                ? ` - ${r.endTime}`
                                : ""}
                            </div>

                            <div>
                              <strong
                                style={{
                                  color:
                                    "var(--text-primary)",
                                }}
                              >
                                Participants:
                              </strong>{" "}
                              {r.participants ||
                                "N/A"}
                            </div>

                            <div>
                              <strong
                                style={{
                                  color:
                                    "var(--text-primary)",
                                }}
                              >
                                Purpose:
                              </strong>{" "}
                              {r.purpose ||
                                "N/A"}
                            </div>

                            <div>
                              <strong
                                style={{
                                  color:
                                    "var(--text-primary)",
                                }}
                              >
                                Remarks:
                              </strong>{" "}
                              {r.remarks ||
                                "None"}
                            </div>
                          </div>

                          {/* CONFLICT NOTICE */}
                          {conflict && (
                            <div
                              style={{
                                marginTop: 10,
                                padding:
                                  "8px 10px",
                                borderRadius: 6,
                                backgroundColor:
                                  "rgba(220, 53, 69, 0.08)",
                                color:
                                  "#b02a37",
                                fontSize:
                                  11,
                                fontWeight:
                                  600,
                              }}
                            >
                              ⚠ Schedule conflict
                              detected for this
                              facility.
                            </div>
                          )}

                          {/* ACTIONS */}
                          <div
                            style={{
                              display:
                                "flex",
                              gap: 8,
                              marginTop: 14,
                              paddingTop:
                                12,
                              borderTop:
                                "1px solid var(--border-color)",
                            }}
                          >
                            {r.status ===
                              "Pending" && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() =>
                                  onEdit(
                                    r.id
                                  )
                                }
                              >
                                Edit
                              </button>
                            )}

                            {(
                              r.status ===
                                "Pending" ||
                              r.status ===
                                "Approved"
                            ) && (
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={async () => {
                                  const confirmed =
                                    window.confirm(
                                      `Cancel reservation for ${r.facility} on ${r.date}?`
                                    );

                                  if (
                                    !confirmed
                                  ) {
                                    return;
                                  }

                                  try {
                                    await actions.remove(
                                      r.id
                                    );
                                  } catch (
                                    error
                                  ) {
                                    // Error already handled
                                    // by useReservations.js
                                  }
                                }}
                              >
                                Cancel Reservation
                              </button>
                            )}

                            {(r.status ===
                              "Completed" ||
                              r.status ===
                                "Cancelled" ||
                              r.status ===
                                "In Use") && (
                              <span
                                style={{
                                  fontSize:
                                    11,
                                  color:
                                    "var(--text-muted)",
                                  alignSelf:
                                    "center",
                                }}
                              >
                                {r.status ===
                                "In Use"
                                  ? "Facility currently in use"
                                  : r.status ===
                                    "Completed"
                                  ? "Reservation completed"
                                  : "Reservation cancelled"}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              )}
            </>
          ) : (
            <p
              style={{
                color:
                  "var(--text-muted)",
                fontStyle:
                  "italic",
                marginTop: 40,
              }}
            >
              Select a date to view reservations
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

