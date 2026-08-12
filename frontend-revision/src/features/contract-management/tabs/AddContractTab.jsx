import { useEffect, useState } from "react";
import { CONTRACT_TYPES, RENEWAL_OPTIONS, CONTRACT_STATUSES } from "../constants.js";

const emptyForm = {
  number: "",
  name: "",
  type: "",
  party: "",
  start: "",
  end: "",
  value: "",
  paymentTerms: "",
  renewalOption: "",
  status: "",
  description: "",
};

export default function AddContractTab({ contracts, editingId, actions, onDone, onClose }) {
  const [form, setForm] = useState(emptyForm);
  const isEditing = Boolean(editingId);

  useEffect(() => {
    if (isEditing) {
      const item = contracts.find((c) => c.id === editingId);
      setForm(item ? { ...emptyForm, ...item } : emptyForm);
    } else {
      setForm(emptyForm);
    }
  }, [editingId, contracts]);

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
    <div className="modal-overlay show contract-add-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box contract-add-modal-box" role="dialog" aria-modal="true" aria-labelledby="contract-add-title">
        <div className="modal-header">
          <div>
            <h2 id="contract-add-title">{isEditing ? "Edit Contract" : "Add New Contract"}</h2>
            <p className="contract-modal-subtitle">Enter the contract information below. No sample data is pre-filled.</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="core-form contract-add-form" onSubmit={handleSubmit}>
          <div className="contract-form-section">
            <h3>Contract Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contractNumber">Contract Number</label>
                <input type="text" id="contractNumber" placeholder="Enter contract number" required value={form.number} onChange={(e) => updateField("number", e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="contractName">Contract Title</label>
                <input type="text" id="contractName" placeholder="Enter contract title" required value={form.name} onChange={(e) => updateField("name", e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contractType">Contract Type</label>
                <select id="contractType" required value={form.type} onChange={(e) => updateField("type", e.target.value)}>
                  <option value="">Select contract type</option>
                  {CONTRACT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="contractParty">Counterparty</label>
                <input type="text" id="contractParty" placeholder="Enter client, vendor, employee, or other party" required value={form.party} onChange={(e) => updateField("party", e.target.value)} />
              </div>
            </div>
          </div>

          <div className="contract-form-section">
            <h3>Dates, Value &amp; Renewal</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contractStart">Start Date</label>
                <input type="date" id="contractStart" required value={form.start} onChange={(e) => updateField("start", e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="contractEnd">End Date</label>
                <input type="date" id="contractEnd" required value={form.end} onChange={(e) => updateField("end", e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contractValue">Contract Value</label>
                <input type="number" min="0" step="0.01" id="contractValue" placeholder="Enter contract value" value={form.value} onChange={(e) => updateField("value", e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="contractPaymentTerms">Payment Terms</label>
                <input type="text" id="contractPaymentTerms" placeholder="Enter payment terms" value={form.paymentTerms} onChange={(e) => updateField("paymentTerms", e.target.value)} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contractRenewalOption">Renewal Status</label>
                <select id="contractRenewalOption" required value={form.renewalOption} onChange={(e) => updateField("renewalOption", e.target.value)}>
                  <option value="">Select renewal option</option>
                  {RENEWAL_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="contractStatus">Status</label>
                <select id="contractStatus" required value={form.status} onChange={(e) => updateField("status", e.target.value)}>
                  <option value="">Select status</option>
                  {CONTRACT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="contract-form-section">
            <h3>Terms &amp; Document</h3>
            <div className="form-group">
              <label htmlFor="contractDescription">Description / Terms &amp; Conditions</label>
              <textarea id="contractDescription" rows={4} placeholder="Enter contract terms, obligations, clauses, or notes" value={form.description} onChange={(e) => updateField("description", e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="contractUpload">Signed Contract Document</label>
              <input type="file" id="contractUpload" accept="application/pdf" />
              <small className="form-help">Upload the signed contract PDF when available.</small>
            </div>
          </div>

          <div className="modal-footer contract-add-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{isEditing ? "Save Changes" : "Save Contract"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
