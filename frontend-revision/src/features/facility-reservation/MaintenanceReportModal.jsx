import { useState } from "react";
import { todayStr } from "./utils.js";

const emptyReport = {
  workPerformed: "",
  materialsUsed: "",
  findings: "",
  recommendation: "",
  dateCompleted: todayStr(),
  beforePhoto: "",
  afterPhoto: "",
  signature: "",
};

export default function MaintenanceReportModal({ jobOrder, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyReport);

  if (!jobOrder) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(jobOrder.id, form);
    onClose();
  }

  return (
    <div className="modal-overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>Maintenance Report — {jobOrder.jobOrderNo}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="core-form">
              <div className="form-group">
                <label>Job Order Number</label>
                <input type="text" value={jobOrder.jobOrderNo} disabled />
              </div>
              <div className="form-group">
                <label>Work Performed</label>
                <textarea
                  rows={2}
                  required
                  value={form.workPerformed}
                  onChange={(e) => setForm((f) => ({ ...f, workPerformed: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Materials Used</label>
                <textarea
                  rows={2}
                  value={form.materialsUsed}
                  onChange={(e) => setForm((f) => ({ ...f, materialsUsed: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Findings</label>
                <textarea
                  rows={2}
                  value={form.findings}
                  onChange={(e) => setForm((f) => ({ ...f, findings: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Recommendation</label>
                <textarea
                  rows={2}
                  value={form.recommendation}
                  onChange={(e) => setForm((f) => ({ ...f, recommendation: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Date Completed</label>
                <input
                  type="date"
                  required
                  value={form.dateCompleted}
                  onChange={(e) => setForm((f) => ({ ...f, dateCompleted: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Upload Before Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setForm((f) => ({ ...f, beforePhoto: e.target.files?.[0]?.name || "" }))}
                />
              </div>
              <div className="form-group">
                <label>Upload After Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setForm((f) => ({ ...f, afterPhoto: e.target.files?.[0]?.name || "" }))}
                />
              </div>
              <div className="form-group">
                <label>Employee Signature</label>
                <input
                  type="text"
                  required
                  placeholder="Type your full name to sign"
                  value={form.signature}
                  onChange={(e) => setForm((f) => ({ ...f, signature: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="submit" className="btn btn-primary">
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
