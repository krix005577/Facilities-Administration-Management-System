export default function VisitorDetailsModal({
  visitor,
  onClose,
  onPrintPass,
}) {
  if (!visitor) return null;

  const initials = (
    (visitor.firstName?.[0] || "") +
    (visitor.lastName?.[0] || "")
  ).toUpperCase();

  return (
    <div
      className="modal-overlay show"
      onClick={(e) =>
        e.target === e.currentTarget && onClose()
      }
    >
      <div className="modal-box">
        <div className="modal-header">
          <h2>Visitor Profile</h2>

          <button
            className="modal-close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              display: "flex",
              gap: 16,
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <div
              className="avatar-large"
              style={{
                width: 64,
                height: 64,
                fontSize: 18,
              }}
            >
              {initials || "—"}
            </div>

            <div>
              <h3 style={{ margin: 0 }}>
                {visitor.firstName} {visitor.lastName}
              </h3>

              <small style={{ color: "var(--text-muted)" }}>
                {visitor.visitorId || "No Visitor ID"}
              </small>
            </div>
          </div>

          <div className="doc-info-grid">
            <div>
              <span className="doc-info-label">
                Visitor ID
              </span>
              <span>{visitor.visitorId || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Full Name
              </span>
              <span>
                {visitor.firstName} {visitor.lastName}
              </span>
            </div>

            <div>
              <span className="doc-info-label">
                Contact Number
              </span>
              <span>{visitor.contact || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Email
              </span>
              <span>{visitor.email || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Company
              </span>
              <span>{visitor.company || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Visitor Type
              </span>
              <span>{visitor.type || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Purpose
              </span>
              <span>{visitor.purpose || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Employee to Visit
              </span>
              <span>
                {visitor.employeeToVisit || "—"}
              </span>
            </div>

            <div>
              <span className="doc-info-label">
                Department
              </span>
              <span>{visitor.department || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Visit Date
              </span>
              <span>{visitor.date || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Start Time
              </span>
              <span>{visitor.time || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                End Time
              </span>
              <span>{visitor.endTime || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                ID Presented
              </span>
              <span>{visitor.idPresented || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Status
              </span>
              <span>{visitor.status || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Check In
              </span>
              <span>{visitor.checkedInAt || "—"}</span>
            </div>

            <div>
              <span className="doc-info-label">
                Check Out
              </span>
              <span>{visitor.checkedOutAt || "—"}</span>
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <span className="doc-info-label">
                Remarks
              </span>
              <span>{visitor.remarks || "—"}</span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            className="btn btn-secondary"
            onClick={() => onPrintPass(visitor.id)}
          >
            Print Pass
          </button>

          <button
            className="btn btn-secondary"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}