import { useEffect, useState } from "react";
import { FACILITY_INFO } from "../constants.js";

const emptyForm = {
  applicant: "",
  department: "",
  facility: FACILITY_INFO[0]?.name || "",
  date: "",
  time: "",
  endTime: "",
  participants: "",
  purpose: "",
  remarks: "",
};

export default function NewReservationTab({ reservations, actions, editingIndex, prefillFacility, onDone }) {
  const [form, setForm] = useState(emptyForm);

  const isEditing = editingIndex !== null && editingIndex !== undefined;

  // Load the record being edited, or prefill the facility picked from the
  // Facility List's Reserve button. Runs whenever the parent hands us a new
  // target — this is the tab's one source of truth for what it's editing.
  useEffect(() => {
    if (isEditing) {
      const item = reservations[editingIndex];
      if (item) setForm({ ...emptyForm, ...item });
    } else if (prefillFacility) {
      setForm({ ...emptyForm, facility: prefillFacility });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingIndex, prefillFacility]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (isEditing) {
      actions.update(editingIndex, form);
    } else {
      actions.add(form);
    }
    setForm(emptyForm);
    onDone();
  }

  return (
    <div className="card-panel">
      <h2>{isEditing ? "Modify Reservation" : "New Reservation"}</h2>
      <form className="core-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="resApplicant">Requested By</label>
            <input
              type="text"
              id="resApplicant"
              placeholder="e.g. Adrian"
              required
              value={form.applicant}
              onChange={(e) => updateField("applicant", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="resDepartment">Department</label>
            <input
              type="text"
              id="resDepartment"
              placeholder="e.g. HR Department"
              required
              value={form.department}
              onChange={(e) => updateField("department", e.target.value)}
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="resFacility">Facility</label>
          <select
            id="resFacility"
            value={form.facility}
            onChange={(e) => updateField("facility", e.target.value)}
          >
            {FACILITY_INFO.map((f) => (
              <option key={f.name}>{f.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="resDate">Reservation Date</label>
          <input
            type="date"
            id="resDate"
            required
            value={form.date}
            onChange={(e) => updateField("date", e.target.value)}
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="resTime">Start Time</label>
            <input
              type="time"
              id="resTime"
              required
              value={form.time}
              onChange={(e) => updateField("time", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="resEndTime">End Time</label>
            <input
              type="time"
              id="resEndTime"
              required
              value={form.endTime}
              onChange={(e) => updateField("endTime", e.target.value)}
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="resParticipants">Expected Participants</label>
          <input
            type="number"
            id="resParticipants"
            min="1"
            placeholder="e.g. 8"
            value={form.participants}
            onChange={(e) => updateField("participants", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="resPurpose">Purpose</label>
          <textarea
            id="resPurpose"
            rows={3}
            placeholder="State purpose of reservation..."
            required
            value={form.purpose}
            onChange={(e) => updateField("purpose", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="resRemarks">Remarks</label>
          <textarea
            id="resRemarks"
            rows={2}
            placeholder="Optional remarks..."
            value={form.remarks}
            onChange={(e) => updateField("remarks", e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary">
          {isEditing ? "Save Changes" : "Submit Reservation Request"}
        </button>
      </form>
    </div>
  );
}
