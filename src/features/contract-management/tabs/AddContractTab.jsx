import { useEffect, useState } from "react";
import { CONTRACT_TYPES, RENEWAL_OPTIONS, CONTRACT_STATUSES } from "../constants.js";

const emptyForm = {
  number: "",
  name: "",
  type: CONTRACT_TYPES[0],
  party: "",
  start: "",
  end: "",
  startTime: "",
  endTime: "",
  renewalOption: RENEWAL_OPTIONS[0],
  status: CONTRACT_STATUSES[0],
  description: "",
};

export default function AddContractTab({ contracts, editingId, actions, onDone }) {
  const [form, setForm] = useState(emptyForm);

  const isEditing = Boolean(editingId);

  // Load the record being edited (picked via the Contract List's Edit
  // button), or reset to a blank form otherwise — this is the tab's one
  // source of truth for what it's editing.
  useEffect(() => {
    if (isEditing) {
      const item = contracts.find((c) => c.id === editingId);
      if (item) setForm({ ...emptyForm, ...item });
    } else {
      setForm(emptyForm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (isEditing) {
      actions.update(editingId, form);
    } else {
      actions.add(form);
    }
    setForm(emptyForm);
    onDone();
  }

  return (
    <div className="card-panel">
      <h2>{isEditing ? "Edit Contract" : "Add New Contract"}</h2>
      <form className="core-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="contractNumber">Contract Number</label>
            <input
              type="text"
              id="contractNumber"
              placeholder="e.g. CT-001"
              required
              value={form.number}
              onChange={(e) => updateField("number", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="contractName">Contract Name</label>
            <input
              type="text"
              id="contractName"
              placeholder="e.g. Service Agreement"
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="contractType">Contract Type</label>
            <select id="contractType" value={form.type} onChange={(e) => updateField("type", e.target.value)}>
              {CONTRACT_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="contractParty">Client / Employee Name</label>
            <input
              type="text"
              id="contractParty"
              placeholder="e.g. ABC Corporation"
              required
              value={form.party}
              onChange={(e) => updateField("party", e.target.value)}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="contractStart">Start Date</label>
            <input
              type="date"
              id="contractStart"
              required
              value={form.start}
              onChange={(e) => updateField("start", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="contractEnd">End Date</label>
            <input
              type="date"
              id="contractEnd"
              required
              value={form.end}
              onChange={(e) => updateField("end", e.target.value)}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="contractStartTime">Start Time</label>
            <input
              type="time"
              id="contractStartTime"
              value={form.startTime}
              onChange={(e) => updateField("startTime", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="contractEndTime">End Time</label>
            <input
              type="time"
              id="contractEndTime"
              value={form.endTime}
              onChange={(e) => updateField("endTime", e.target.value)}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="contractRenewalOption">Renewal Option</label>
            <select
              id="contractRenewalOption"
              value={form.renewalOption}
              onChange={(e) => updateField("renewalOption", e.target.value)}
            >
              {RENEWAL_OPTIONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="contractStatus">Status</label>
            <select id="contractStatus" value={form.status} onChange={(e) => updateField("status", e.target.value)}>
              {CONTRACT_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="contractDescription">Description / Terms &amp; Conditions</label>
          <textarea
            id="contractDescription"
            rows={3}
            placeholder="Summary of terms..."
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="contractUpload">Upload Contract PDF</label>
          <input type="file" id="contractUpload" accept="application/pdf" />
        </div>
        <button type="submit" className="btn btn-primary">
          {isEditing ? "Save Changes" : "Save Contract"}
        </button>
      </form>
    </div>
  );
}
