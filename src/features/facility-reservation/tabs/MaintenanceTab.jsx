import { useMemo, useState } from "react";
import { FACILITY_INFO, MAINTENANCE_STATUSES, MAINTENANCE_CAUSES, MAINTENANCE_PRIORITIES, MAINTENANCE_TYPES, MAINTENANCE_STAFF_ROSTER } from "../constants.js";
import { formatDisplayDate, todayStr } from "../utils.js";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import MaintenanceDetailsModal from "../MaintenanceDetailsModal.jsx";
import MaintenanceCalendarView from "../MaintenanceCalendarView.jsx";
import * as XLSX from 'xlsx';
import html2pdf from 'html2pdf.js';

export default function MaintenanceTab({ maintenance, actions, isAdmin, isHR }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [causeFilter, setCauseFilter] = useState("");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [viewingEntry, setViewingEntry] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);

  // Only ADMIN and HR can manage (view and edit) the maintenance section
  const canManage = isAdmin || isHR;

  // Check if maintenance is overdue
  const isOverdue = (entry) => {
    if (entry.status === "Completed") return false;
    if (!entry.scheduledDate) return false;
    return entry.scheduledDate < todayStr();
  };

  const filtered = useMemo(() => {
    return maintenance
      .filter((item) => !search || item.facility.toLowerCase().includes(search.toLowerCase()))
      .filter((item) => !statusFilter || item.status === statusFilter)
      .filter((item) => !priorityFilter || item.priority === priorityFilter)
      .filter((item) => !typeFilter || item.maintenanceType === typeFilter)
      .filter((item) => !causeFilter || item.cause === causeFilter)
      .filter((item) => {
        if (!dateRange.from && !dateRange.to) return true;
        const itemDate = item.scheduledDate || item.date;
        if (dateRange.from && itemDate < dateRange.from) return false;
        if (dateRange.to && itemDate > dateRange.to) return false;
        return true;
      })
      .sort((a, b) => {
        let aVal = a[sortBy];
        let bVal = b[sortBy];
        
        // Handle date sorting
        if (sortBy === "date" || sortBy === "scheduledDate") {
          aVal = new Date(aVal || "");
          bVal = new Date(bVal || "");
        }
        
        const comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        return sortOrder === "asc" ? comparison : -comparison;
      });
  }, [maintenance, search, statusFilter, priorityFilter, typeFilter, causeFilter, dateRange, sortBy, sortOrder]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  function handleDelete(id) {
    if (window.confirm("Remove this maintenance schedule entry?")) {
      actions.remove(id);
    }
  }

  // Export to EXCEL
  function handleExportExcel() {
    if (filtered.length === 0) {
      alert("No data to export");
      return;
    }
    const headers = ["Facility", "Type", "Cause", "Priority", "Status", "Assigned To", "Scheduled Date", "Downtime (hrs)", "Date Created"];
    const rows = filtered.map(m => [
      m.facility,
      m.maintenanceType,
      m.cause,
      m.priority,
      m.status,
      m.assignedTo || "—",
      formatDisplayDate(m.scheduledDate) || "—",
      m.downtime || "—",
      formatDisplayDate(m.date),
    ]);
    
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Maintenance");
    
    // Auto-size columns
    ws['!cols'] = [
      { wch: 15 },
      { wch: 15 },
      { wch: 20 },
      { wch: 12 },
      { wch: 15 },
      { wch: 18 },
      { wch: 15 },
      { wch: 12 },
      { wch: 15 },
    ];
    
    XLSX.writeFile(wb, `maintenance-report-${todayStr()}.xlsx`);
  }

  // Export to PDF
  function handleExportPDF() {
    if (filtered.length === 0) {
      alert("No data to export");
      return;
    }

    const headers = ["Facility", "Type", "Cause", "Priority", "Status", "Assigned To", "Scheduled Date", "Downtime (hrs)", "Date Created"];
    const rows = filtered.map(m => [
      m.facility,
      m.maintenanceType,
      m.cause,
      m.priority,
      m.status,
      m.assignedTo || "—",
      formatDisplayDate(m.scheduledDate) || "—",
      m.downtime || "—",
      formatDisplayDate(m.date),
    ]);

    let htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h2 { color: #333; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #4CAF50; color: white; padding: 10px; text-align: left; border: 1px solid #ddd; }
            td { padding: 8px; border: 1px solid #ddd; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .timestamp { text-align: center; margin-top: 20px; font-size: 10px; color: #666; }
          </style>
        </head>
        <body>
          <h2>Maintenance Schedule Report</h2>
          <table>
            <thead>
              <tr>
                ${headers.map(h => `<th>${h}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows.map(row => `
                <tr>
                  ${row.map(cell => `<td>${cell}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="timestamp">Generated on ${new Date().toLocaleString()}</div>
        </body>
      </html>
    `;

    const element = document.createElement('div');
    element.innerHTML = htmlContent;

    const opt = {
      margin: 10,
      filename: `maintenance-report-${todayStr()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { orientation: 'landscape', unit: 'mm', format: 'a4' }
    };

    html2pdf().set(opt).from(element).save();
  }

  // Row shown while the details modal is open needs to reflect the latest
  // data (e.g. right after advancing its status), not the stale object
  // captured when the row was first clicked.
  const modalEntry = viewingEntry ? maintenance.find((m) => m.id === viewingEntry.id) || null : null;

  return (
    <>

      <div className="card-panel">
        <div className="toolbar-row" style={{ justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>Maintenance Schedule</h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button 
              type="button" 
              className="btn btn-secondary btn-sm" 
              onClick={() => setShowCalendar(!showCalendar)}
            >
              {showCalendar ? "Table View" : "Calendar View"}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary btn-sm" 
              onClick={handleExportExcel}
            >
              Export Excel
            </button>
            <button 
              type="button" 
              className="btn btn-secondary btn-sm" 
              onClick={handleExportPDF}
            >
              Export PDF
            </button>
          </div>
        </div>

        {showCalendar ? (
          <MaintenanceCalendarView 
            maintenance={maintenance} 
            onSelectDate={(dateStr) => {
              setDateRange({ from: dateStr, to: dateStr });
              setShowCalendar(false);
            }} 
          />
        ) : (
          <>
            <div className="toolbar-row" style={{ flexWrap: "wrap", gap: 8 }}>
              <div className="search-box" style={{ flex: "1 1 200px", minWidth: 150 }}>
            <input
              type="text"
              placeholder="Search facility..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="category-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ minWidth: 120 }}
          >
            <option value="">All Statuses</option>
            {MAINTENANCE_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            className="category-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{ minWidth: 110 }}
          >
            <option value="">All Priorities</option>
            {MAINTENANCE_PRIORITIES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <select
            className="category-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            style={{ minWidth: 110 }}
          >
            <option value="">All Types</option>
            {MAINTENANCE_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select
            className="category-select"
            value={causeFilter}
            onChange={(e) => setCauseFilter(e.target.value)}
            style={{ minWidth: 120 }}
          >
            <option value="">All Causes</option>
            {MAINTENANCE_CAUSES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="toolbar-row" style={{ flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 8, flex: "1 1 auto", minWidth: 200 }}>
            <label style={{ display: "flex", alignItems: "center", fontSize: 12 }}>
              <span style={{ marginRight: 6 }}>From:</span>
              <input
                type="date"
                value={dateRange.from}
                onChange={(e) => setDateRange((d) => ({ ...d, from: e.target.value }))}
                style={{ padding: "4px 8px", borderRadius: 4 }}
              />
            </label>
            <label style={{ display: "flex", alignItems: "center", fontSize: 12 }}>
              <span style={{ marginRight: 6 }}>To:</span>
              <input
                type="date"
                value={dateRange.to}
                onChange={(e) => setDateRange((d) => ({ ...d, to: e.target.value }))}
                style={{ padding: "4px 8px", borderRadius: 4 }}
              />
            </label>
          </div>
        </div>

        <div className="table-container">
          <table className="core-table">
            <thead>
              <tr>
                <th>Facility</th>
                <th>Type</th>
                <th>Cause</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Scheduled</th>
                <th>Downtime</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={canManage ? 9 : 8} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No maintenance entries match your filters.
                  </td>
                </tr>
              ) : (
                visible.map((item) => (
                  <tr key={item.id} style={{ opacity: item.status === "Completed" ? 0.6 : 1 }}>
                    <td>
                      <button
                        type="button"
                        onClick={() => setViewingEntry(item)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = "#10b981";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = "#000000";
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          padding: 0,
                          font: "inherit",
                          fontWeight: 700,
                          color: "#000000",
                          cursor: "pointer",
                          textDecoration: "none",
                          transition: "all 0.2s",
                        }}
                      >
                        {item.facility}
                      </button>
                    </td>
                    <td>
                      <span style={{ fontSize: 11, padding: "2px 6px", borderRadius: 3, backgroundColor: "var(--bg-light)" }}>
                        {item.maintenanceType}
                      </span>
                    </td>
                    <td style={{ fontSize: 12 }}>{item.cause || "—"}</td>
                    <td>
                      <span className={`badge-priority ${item.priority.toLowerCase()}`}>
                        {item.priority}
                      </span>
                      {isOverdue(item) && (
                        <span style={{ marginLeft: 6, color: "#d9534f", fontWeight: 700, fontSize: 11 }}>⚠️ OVERDUE</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge-status ${item.status.toLowerCase().replace(/\s+/g, "-")}`}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ fontSize: 12 }}>{item.assignedTo || "—"}</td>
                    <td style={{ fontSize: 12 }}>{item.scheduledDate ? formatDisplayDate(item.scheduledDate) : "—"}</td>
                    <td style={{ fontSize: 12 }}>{item.downtime > 0 ? `${item.downtime}h` : "—"}</td>
                    {canManage && (
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => setViewingEntry(item)}>
                          View
                        </button>{" "}
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>
                          Archive
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
            </div>
            <Pager page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
          </>
        )}
      </div>

      {modalEntry && (
        <MaintenanceDetailsModal
          entry={modalEntry}
          canManage={canManage}
          onClose={() => setViewingEntry(null)}
          onUpdateStatus={actions.updateStatus}
          onUpdateField={actions.updateField}
          onUpdateFields={actions.updateFields}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}
