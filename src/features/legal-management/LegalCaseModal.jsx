import { CASE_TIMELINE } from "./constants.js";

// Mirrors the legacy legalCaseModal: a fixed timeline shown for whichever
// case row was clicked (the original markup wasn't case-specific either).
export default function LegalCaseModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>Case Timeline</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          <ul className="timeline-list">
            {CASE_TIMELINE.map((step) => (
              <li key={step.label} className={step.done ? "timeline-done" : "timeline-pending"}>
                {step.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="modal-footer">
          <button className="btn btn-danger" onClick={() => window.alert("Case marked as closed.")}>
            Close Case
          </button>
        </div>
      </div>
    </div>
  );
}
