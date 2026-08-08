import { useState } from "react";
import { MAINTENANCE_STATUSES, MAINTENANCE_PRIORITIES, MAINTENANCE_TYPES, MAINTENANCE_STAFF_ROSTER } from "./constants.js";
import { formatDisplayDate, todayStr } from "./utils.js";

function StatusBadge({ status }) {
  return <span className={`badge-status ${status.toLowerCase().replace(/\s+/g, "-")}`}>{status}</span>;
}

function PriorityBadge({ priority }) {
  return <span className={`badge-priority ${priority.toLowerCase()}`}>{priority}</span>;
}

export default function MaintenanceDetailsModal({ entry, canManage, onClose, onUpdateStatus, onUpdateField, onUpdateFields, onDelete }) {
  const stageIndex = MAINTENANCE_STATUSES.indexOf(entry?.status);
  const nextStatuses = entry ? MAINTENANCE_STATUSES.slice(stageIndex + 1) : [];

  const [nextStatus, setNextStatus] = useState(nextStatuses[0] || "");
  const [nextDate, setNextDate] = useState(todayStr());
  const [editMode, setEditMode] = useState({
    priority: false,
    maintenanceType: false,
    assignedTo: false,
    downtime: false,
  });
  const [editValues, setEditValues] = useState({
    priority: entry?.priority || "Medium",
    maintenanceType: entry?.maintenanceType || "Corrective",
    assignedTo: entry?.assignedTo || "",
    downtime: entry?.downtime || 0,
  });

  if (!entry) return null;

  const needsMaintenance = entry.status !== "Completed";

  const isOverdue = entry.status !== "Completed" && entry.scheduledDate && entry.scheduledDate < todayStr();

  function handleAdvance(e) {
    e.preventDefault();
    if (!nextStatus) return;
    onUpdateStatus(entry.id, nextStatus, nextDate);
    setNextStatus(MAINTENANCE_STATUSES[MAINTENANCE_STATUSES.indexOf(nextStatus) + 1] || "");
  }

  function handleSaveEdit(field) {
    onUpdateField(entry.id, field, editValues[field]);
    setEditMode((m) => ({ ...m, [field]: false }));
  }

  return (
    <div className="modal-overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>{entry.facility}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="doc-info-grid">
            <div>
              <span className="doc-info-label">Needs Maintenance?</span>
              <span>
                <span className={`badge-status ${needsMaintenance ? "unavailable" : "approved"}`}>
                  {needsMaintenance ? "Yes — still active" : "No — resolved"}
                </span>
              </span>
            </div>
            <div>
              <span className="doc-info-label">Current Status</span>
              <span>
                <StatusBadge status={entry.status} />
              </span>
            </div>
            <div>
              <span className="doc-info-label">Maintenance Type</span>
              <span>
                {editMode.maintenanceType ? (
                  <select
                    value={editValues.maintenanceType}
                    onChange={(e) => setEditValues((v) => ({ ...v, maintenanceType: e.target.value }))}
                    onBlur={() => handleSaveEdit("maintenanceType")}
                    style={{ padding: "4px 6px" }}
                  >
                    {MAINTENANCE_TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                ) : (
                  <span
                    onClick={() => canManage && setEditMode((m) => ({ ...m, maintenanceType: true }))}
                    style={{ cursor: canManage ? "pointer" : "default", textDecoration: canManage ? "underline" : "none" }}
                  >
                    {entry.maintenanceType}
                  </span>
                )}
              </span>
            </div>
            <div>
              <span className="doc-info-label">Priority</span>
              <span>
                {editMode.priority ? (
                  <select
                    value={editValues.priority}
                    onChange={(e) => setEditValues((v) => ({ ...v, priority: e.target.value }))}
                    onBlur={() => handleSaveEdit("priority")}
                    style={{ padding: "4px 6px" }}
                  >
                    {MAINTENANCE_PRIORITIES.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                ) : (
                  <span
                    onClick={() => canManage && setEditMode((m) => ({ ...m, priority: true }))}
                    style={{ cursor: canManage ? "pointer" : "default" }}
                  >
                    <PriorityBadge priority={entry.priority} />
                  </span>
                )}
              </span>
            </div>
            <div>
              <span className="doc-info-label">Assigned To</span>
              <span>
                {editMode.assignedTo ? (
                  <select
                    value={editValues.assignedTo}
                    onChange={(e) => setEditValues((v) => ({ ...v, assignedTo: e.target.value }))}
                    onBlur={() => handleSaveEdit("assignedTo")}
                    style={{ padding: "4px 6px" }}
                  >
                    <option value="">— Unassigned —</option>
                    {MAINTENANCE_STAFF_ROSTER.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  <span
                    onClick={() => canManage && setEditMode((m) => ({ ...m, assignedTo: true }))}
                    style={{ cursor: canManage ? "pointer" : "default", textDecoration: canManage ? "underline" : "none" }}
                  >
                    {entry.assignedTo || "— Unassigned —"}
                  </span>
                )}
              </span>
            </div>
            <div>
              <span className="doc-info-label">Downtime (hours)</span>
              <span>
                {editMode.downtime ? (
                  <input
                    type="number"
                    min="0"
                    value={editValues.downtime}
                    onChange={(e) => setEditValues((v) => ({ ...v, downtime: e.target.value }))}
                    onBlur={() => handleSaveEdit("downtime")}
                    style={{ padding: "4px 6px", width: 80 }}
                  />
                ) : (
                  <span
                    onClick={() => canManage && setEditMode((m) => ({ ...m, downtime: true }))}
                    style={{ cursor: canManage ? "pointer" : "default", textDecoration: canManage ? "underline" : "none" }}
                  >
                    {entry.downtime > 0 ? `${entry.downtime}h` : "—"}
                  </span>
                )}
              </span>
            </div>
            <div>
              <span className="doc-info-label">Scheduled Date</span>
              <span>{entry.scheduledDate ? formatDisplayDate(entry.scheduledDate) : "—"}</span>
            </div>
            {isOverdue && (
              <div style={{ gridColumn: "1 / -1", padding: "8px 12px", backgroundColor: "#fff3cd", borderRadius: 4, border: "1px solid #ffc107" }}>
                <strong style={{ color: "#856404" }}>⚠️ OVERDUE</strong>
                <p style={{ margin: "4px 0 0 0", fontSize: 12, color: "#856404" }}>
                  This maintenance was scheduled for {formatDisplayDate(entry.scheduledDate)} but has not been completed.
                </p>
              </div>
            )}
            <div style={{ gridColumn: "1 / -1" }}>
              <span className="doc-info-label">Possible Cause</span>
              <span>{entry.cause || "—"}</span>
            </div>
          </div>

          <h3 style={{ fontSize: 12.5, fontWeight: 700, margin: "20px 0 10px" }}>Maintenance Timeline</h3>
          <ul className="timeline-list">
            {MAINTENANCE_STATUSES.map((status, i) => {
              const date = entry.statusDates?.[status];
              const reached = i <= stageIndex;
              return (
                <li key={status} className={reached ? "timeline-done" : "timeline-pending"}>
                  {status}
                  {date ? ` — ${formatDisplayDate(date)}` : reached ? "" : " — pending"}
                </li>
              );
            })}
          </ul>

          {canManage && nextStatuses.length > 0 && (
            <form className="core-form form-inline" style={{ marginTop: 18 }} onSubmit={handleAdvance}>
              <div className="form-group" style={{ flex: 1.5 }}>
                <label htmlFor="advanceStatus">Move To</label>
                <select id="advanceStatus" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                  {nextStatuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label htmlFor="advanceDate">Date</label>
                <input
                  type="date"
                  id="advanceDate"
                  required
                  value={nextDate}
                  onChange={(e) => setNextDate(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Update Status
              </button>
            </form>
          )}
        </div>
        {canManage && (
          <div className="modal-footer">
            <button
              className="btn btn-danger"
              onClick={() => {
                onDelete(entry.id);
                onClose();
              }}
            >
              Remove Entry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
