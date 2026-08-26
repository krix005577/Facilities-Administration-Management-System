export default function VisitorPassModal({ visitor, onClose }) {
  if (!visitor) return null;

  return (
    <div className="modal-overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 360 }}>
        <div className="modal-header">
          <h2>Visitor Pass</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="visitor-pass-card">
            <div className="pass-title">VISITOR PASS</div>
            <div className="pass-qr">QR</div>
            <div className="pass-id">ID: {visitor.id.replace("vis", "").slice(-6)}</div>
            <div className="pass-name">
              {visitor.firstName} {visitor.lastName}
            </div>
            <div className="pass-row">
              <span>{visitor.type}</span>
            </div>
            <div className="pass-row">{visitor.purpose}</div>
            <div className="pass-row">
              To: <span>{visitor.employeeToVisit || "—"}{visitor.department ? ` (${visitor.department})` : ""}</span>
            </div>
            <div className="pass-row">
              Check-In: <span>{visitor.checkedInAt || "Not yet checked in"}</span>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary" onClick={() => window.print()}>
            Print
          </button>
        </div>
      </div>
    </div>
  );
}
