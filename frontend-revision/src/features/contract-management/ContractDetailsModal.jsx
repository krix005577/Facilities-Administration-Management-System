import { CONTRACT_STAGES } from "./constants.js";
import { formatDisplayDate, formatDisplayTime } from "./utils.js";

export default function ContractDetailsModal({ contract, onClose, onAddAttachment, onResolveTermination }) {
  if (!contract) return null;

  const currentIndex = CONTRACT_STAGES.indexOf(contract.status);

  function handleAddAttachment() {
    const name = window.prompt("Enter attachment file name:");
    if (!name) return;
    onAddAttachment(contract.id, name);
  }

  return (
    <div className="modal-overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>{contract.name}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="doc-info-grid">
            <div>
              <span className="doc-info-label">Contract Number</span>
              <span>{contract.number}</span>
            </div>
            <div>
              <span className="doc-info-label">Client/Employee</span>
              <span>{contract.party}</span>
            </div>
            <div>
              <span className="doc-info-label">Prepared By</span>
              <span>Admin Workspace</span>
            </div>
            <div>
              <span className="doc-info-label">Reviewed By</span>
              <span>Legal Management</span>
            </div>
            <div>
              <span className="doc-info-label">Approved By</span>
              <span>{contract.status === "Active" ? "Legal Management" : "—"}</span>
            </div>
            <div>
              <span className="doc-info-label">Start Date</span>
              <span>{formatDisplayDate(contract.start)}</span>
            </div>
            <div>
              <span className="doc-info-label">End Date</span>
              <span>{formatDisplayDate(contract.end)}</span>
            </div>
            <div>
              <span className="doc-info-label">Start Time</span>
              <span>{formatDisplayTime(contract.startTime)}</span>
            </div>
            <div>
              <span className="doc-info-label">End Time</span>
              <span>{formatDisplayTime(contract.endTime)}</span>
            </div>
            <div>
              <span className="doc-info-label">Status</span>
              <span>{contract.status}</span>
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <div className="doc-info-label" style={{ marginBottom: 6 }}>
              Terms and Conditions
            </div>
            <p style={{ fontSize: 13, color: "var(--text-main)" }}>
              {contract.description || "No terms provided."}
            </p>
          </div>
          {contract.terminationRequested && (
            <div
              style={{
                marginBottom: 16,
                padding: 12,
                border: "1px solid var(--border-color)",
                borderRadius: 8,
                background: "#fef4dc",
              }}
            >
              <div className="doc-info-label" style={{ marginBottom: 6 }}>
                Termination Request Pending
              </div>
              <p style={{ fontSize: 13, marginBottom: 4 }}>
                Reason: <span>{contract.terminationReason || "—"}</span>
              </p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10 }}>
                Requested: <span>{contract.terminationRequestedAt || "—"}</span>
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onResolveTermination(contract.id, "approve")}
                >
                  Approve Termination
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onResolveTermination(contract.id, "reject")}
                >
                  Reject Request
                </button>
              </div>
            </div>
          )}
          <div style={{ marginBottom: 16 }}>
            <div className="doc-info-label" style={{ marginBottom: 6 }}>
              Approval Progress
            </div>
            <ul className="timeline-list">
              {CONTRACT_STAGES.map((stage, i) => (
                <li key={stage} className={i <= currentIndex ? "timeline-done" : "timeline-pending"}>
                  {stage}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="doc-info-label" style={{ marginBottom: 6 }}>
              Attachments
            </div>
            <ul className="activity-list">
              {!contract.attachments || contract.attachments.length === 0 ? (
                <li style={{ listStyle: "none", color: "var(--text-muted)", paddingLeft: 0 }}>
                  No attachments uploaded.
                </li>
              ) : (
                contract.attachments.map((a, i) => <li key={`${a}-${i}`}>{a}</li>)
              )}
            </ul>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={handleAddAttachment}>
            + Add Attachment
          </button>
        </div>
      </div>
    </div>
  );
}
