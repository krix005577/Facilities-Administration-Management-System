import { useState, useMemo } from "react";
import { formatDisplayDate } from "./utils.js";

export default function MaintenanceCalendarView({ maintenance, onSelectDate }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

  // Get maintenance for current month
  const monthlyMaintenance = useMemo(() => {
    const start = monthStart.toISOString().split("T")[0];
    const end = monthEnd.toISOString().split("T")[0];
    return maintenance.filter((m) => {
      const date = m.scheduledDate || m.date;
      return date >= start && date <= end;
    });
  }, [maintenance, monthStart, monthEnd]);

  // Group maintenance by date
  const maintenanceByDate = useMemo(() => {
    const grouped = {};
    monthlyMaintenance.forEach((m) => {
      const date = m.scheduledDate || m.date;
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(m);
    });
    return grouped;
  }, [monthlyMaintenance]);

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthName = currentMonth.toLocaleString("default", { month: "long", year: "numeric" });

  const days = [];
  const firstDay = firstDayOfMonth(currentMonth);
  const totalDays = daysInMonth(currentMonth);

  // Add empty cells for days before month starts
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  // Add days of month
  for (let day = 1; day <= totalDays; day++) {
    days.push(day);
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High":
        return "#d9534f";
      case "Medium":
        return "#f0ad4e";
      case "Low":
        return "#5cb85c";
      default:
        return "#5bc0de";
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "Preventive":
        return "#5cb85c";
      case "Corrective":
        return "#f0ad4e";
      case "Emergency":
        return "#d9534f";
      default:
        return "#5bc0de";
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <div className="toolbar-row" style={{ justifyContent: "space-between", marginBottom: 16 }}>
        <button className="btn btn-secondary btn-sm" onClick={prevMonth}>
          ← Previous
        </button>
        <h3 style={{ margin: 0 }}>{monthName}</h3>
        <button className="btn btn-secondary btn-sm" onClick={nextMonth}>
          Next →
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
        {/* Day labels */}
        {dayLabels.map((label) => (
          <div key={label} style={{ fontWeight: 700, textAlign: "center", padding: 8, borderBottom: "2px solid var(--border)" }}>
            {label}
          </div>
        ))}

        {/* Calendar days */}
        {days.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} style={{ minHeight: 100 }} />;
          }

          const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dayMaintenance = maintenanceByDate[dateStr] || [];
          const isToday =
            day === new Date().getDate() &&
            currentMonth.getMonth() === new Date().getMonth() &&
            currentMonth.getFullYear() === new Date().getFullYear();

          return (
            <div
              key={day}
              onClick={() => onSelectDate && onSelectDate(dateStr)}
              style={{
                minHeight: 100,
                padding: 8,
                border: "1px solid var(--border)",
                borderRadius: 4,
                backgroundColor: isToday ? "rgba(76, 151, 255, 0.05)" : "transparent",
                cursor: "pointer",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) => {
                if (dayMaintenance.length > 0) {
                  e.currentTarget.style.backgroundColor = "rgba(76, 151, 255, 0.1)";
                }
              }}
              onMouseLeave={(e) => {
                if (dayMaintenance.length > 0) {
                  e.currentTarget.style.backgroundColor = isToday ? "rgba(76, 151, 255, 0.05)" : "transparent";
                }
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 13 }}>
                {day}
                {isToday && <span style={{ marginLeft: 6, color: "var(--primary)" }}>●</span>}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {dayMaintenance.slice(0, 3).map((m, i) => (
                  <div
                    key={i}
                    style={{
                      fontSize: 10,
                      padding: "2px 4px",
                      borderRadius: 2,
                      backgroundColor: getPriorityColor(m.priority),
                      color: "white",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={`${m.facility} - ${m.maintenanceType}`}
                  >
                    {m.facility.split(" ").slice(0, 2).join(" ")}
                  </div>
                ))}
                {dayMaintenance.length > 3 && (
                  <div style={{ fontSize: 10, color: "var(--text-muted)", fontStyle: "italic" }}>
                    +{dayMaintenance.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ marginTop: 24, padding: 16, backgroundColor: "var(--bg-light)", borderRadius: 4 }}>
        <h4 style={{ margin: "0 0 12px 0", fontSize: 12 }}>Priority Legend</h4>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 11 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: 2, backgroundColor: "#d9534f" }} />
            High Priority
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: 2, backgroundColor: "#f0ad4e" }} />
            Medium Priority
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: 2, backgroundColor: "#5cb85c" }} />
            Low Priority
          </label>
        </div>
      </div>
    </div>
  );
}
