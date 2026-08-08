import { useState } from "react";
import { formatDisplayDate } from "./utils.js";

function StatusBadge({ status }) {
  return <span className={`badge-status ${status.toLowerCase().replace(/\s+/g, "-")}`}>{status}</span>;
}

function PriorityBadge({ priority }) {
  return <span className={`badge-priority ${priority.toLowerCase()}`}>{priority}</span>;
}

export default function JobOrderDetailsModal({
  jobOrder,
  isMaintenanceStaff,
  currentStaff,
  staffRoster,
  onClose,
  onAccept,
  onTransfer,
  onStart,
  onUpdateProgress,
  onOpenReport,
}) {
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferTo, setTransferTo] = useState("");
  const [transferReason, setTransferReason] = useState("");

  const [showStart, setShowStart] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [startNotes, setStartNotes] = useState("");

  const [showProgress, setShowProgress] = useState(false);
  const [progressNotes, setProgressNotes] = useState(jobOrder?.progressNotes || "");
  const [progressPhoto, setProgressPhoto] = useState("");

  if (!jobOrder) return null;

  const isOwner = isMaintenanceStaff && jobOrder.assignedTo === currentStaff;
  const otherStaff = staffRoster.filter((s) => s !== jobOrder.assignedTo);

  function submitTransfer(e) {
    e.preventDefault();
    if (!transferTo) return;
    onTransfer(jobOrder.id, { to: transferTo, reason: transferReason });
    setShowTransfer(false);
    setTransferTo("");
    setTransferReason("");
    onClose();
  }

  function submitStart(e) {
    e.preventDefault();
    onStart(jobOrder.id, { startTime, notes: startNotes });
    setShowStart(false);
    onClose();
  }

  function submitProgress(e) {
    e.preventDefault();
    onUpdateProgress(jobOrder.id, {
      notes: progressNotes,
      photos: progressPhoto ? [progressPhoto] : [],
    });
    setShowProgress(false);
    setProgressPhoto("");
  }

  return (
    <div className="modal-overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>Job Order {jobOrder.jobOrderNo}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="doc-info-grid">
            <div>
              <span className="doc-info-label">Job Order Number</span>
              <span>{jobOrder.jobOrderNo}</span>
            </div>
            <div>
              <span className="doc-info-label">Facility</span>
              <span>{jobOrder.facility}</span>
            </div>
            <div>
              <span className="doc-info-label">Building</span>
              <span>{jobOrder.building || "—"}</span>
            </div>
            <div>
              <span className="doc-info-label">Reported By</span>
              <span>{jobOrder.reportedBy || "—"}</span>
            </div>
            <div>
              <span className="doc-info-label">Date Requested</span>
              <span>{formatDisplayDate(jobOrder.dateRequested)}</span>
            </div>
            <div>
              <span className="doc-info-label">Priority</span>
              <span>
                <PriorityBadge priority={jobOrder.priority} />
              </span>
            </div>
            <div>
              <span className="doc-info-label">Assigned By</span>
              <span>{jobOrder.assignedBy}</span>
            </div>
            <div>
              <span className="doc-info-label">Assigned To</span>
              <span>{jobOrder.assignedTo}</span>
            </div>
            <div>
              <span className="doc-info-label">Due Date</span>
              <span>{formatDisplayDate(jobOrder.dueDate)}</span>
            </div>
            <div>
              <span className="doc-info-label">Status</span>
              <span>
                <StatusBadge status={jobOrder.status} />
              </span>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <span className="doc-info-label">Problem Description</span>
              <span>{jobOrder.problem || "—"}</span>
            </div>
          </div>

          {jobOrder.transferHistory.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <span className="doc-info-label">Transfer History</span>
              <ul className="timeline-list" style={{ marginTop: 6 }}>
                {jobOrder.transferHistory.map((t, i) => (
                  <li key={i} className="timeline-done">
                    {t.from} → {t.to}
                    {t.reason ? ` — ${t.reason}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(jobOrder.status === "In Progress" || jobOrder.status === "Completed") && jobOrder.startTime && (
            <div style={{ marginTop: 16 }}>
              <span className="doc-info-label">Progress</span>
              <p style={{ margin: "6px 0 0" }}>
                <strong>Start Time:</strong> {jobOrder.startTime}
              </p>
              {jobOrder.progressNotes && <p style={{ margin: "4px 0 0" }}>{jobOrder.progressNotes}</p>}
              {jobOrder.progressPhotos.length > 0 && (
                <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>
                  📷 {jobOrder.progressPhotos.length} photo(s) uploaded
                </p>
              )}
            </div>
          )}

          {jobOrder.status === "Completed" && jobOrder.report && (
            <div style={{ marginTop: 16 }}>
              <span className="doc-info-label">Maintenance Report</span>
              <div className="doc-info-grid" style={{ marginTop: 6 }}>
                <div>
                  <span className="doc-info-label">Date Completed</span>
                  <span>{formatDisplayDate(jobOrder.report.dateCompleted)}</span>
                </div>
                <div>
                  <span className="doc-info-label">Employee Signature</span>
                  <span>{jobOrder.report.signature || "—"}</span>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <span className="doc-info-label">Work Performed</span>
                  <span>{jobOrder.report.workPerformed || "—"}</span>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <span className="doc-info-label">Materials Used</span>
                  <span>{jobOrder.report.materialsUsed || "—"}</span>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <span className="doc-info-label">Findings</span>
                  <span>{jobOrder.report.findings || "—"}</span>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <span className="doc-info-label">Recommendation</span>
                  <span>{jobOrder.report.recommendation || "—"}</span>
                </div>
                <div>
                  <span className="doc-info-label">Before Photo</span>
                  <span>{jobOrder.report.beforePhoto || "—"}</span>
                </div>
                <div>
                  <span className="doc-info-label">After Photo</span>
                  <span>{jobOrder.report.afterPhoto || "—"}</span>
                </div>
              </div>
            </div>
          )}

          {isOwner && jobOrder.status === "Pending" && showTransfer && (
            <form className="core-form" style={{ marginTop: 16 }} onSubmit={submitTransfer}>
              <h3 style={{ margin: "0 0 8px" }}>Transfer Job Order</h3>
              <div className="form-group">
                <label>Transfer To</label>
                <select value={transferTo} onChange={(e) => setTransferTo(e.target.value)} required>
                  <option value="">Select staff...</option>
                  {otherStaff.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Reason</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Currently assigned to another emergency repair."
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Transfer
              </button>
            </form>
          )}

          {isOwner && jobOrder.status === "Accepted" && showStart && (
            <form className="core-form" style={{ marginTop: 16 }} onSubmit={submitStart}>
              <h3 style={{ margin: "0 0 8px" }}>Start Maintenance</h3>
              <div className="form-group">
                <label>Start Time</label>
                <input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea rows={2} value={startNotes} onChange={(e) => setStartNotes(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Start Maintenance
              </button>
            </form>
          )}

          {isOwner && jobOrder.status === "In Progress" && showProgress && (
            <form className="core-form" style={{ marginTop: 16 }} onSubmit={submitProgress}>
              <h3 style={{ margin: "0 0 8px" }}>Update Progress</h3>
              <div className="form-group">
                <label>Notes</label>
                <textarea rows={2} value={progressNotes} onChange={(e) => setProgressNotes(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Upload Photos</label>
                <input type="file" accept="image/*" onChange={(e) => setProgressPhoto(e.target.files?.[0]?.name || "")} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Progress
              </button>
            </form>
          )}
        </div>
        {isOwner && (
          <div className="modal-footer">
            {jobOrder.status === "Pending" && (
              <>
                <button className="btn btn-primary" onClick={() => onAccept(jobOrder.id)}>
                  ✅ Accept
                </button>
                <button className="btn btn-secondary" onClick={() => setShowTransfer((v) => !v)}>
                  🔄 Transfer
                </button>
              </>
            )}
            {jobOrder.status === "Accepted" && (
              <button className="btn btn-primary" onClick={() => setShowStart((v) => !v)}>
                Start Maintenance
              </button>
            )}
            {jobOrder.status === "In Progress" && (
              <>
                <button className="btn btn-secondary" onClick={() => setShowProgress((v) => !v)}>
                  Update Progress
                </button>
                <button className="btn btn-primary" onClick={() => onOpenReport(jobOrder)}>
                  Complete Maintenance
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
