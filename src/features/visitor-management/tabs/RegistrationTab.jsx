import { useEffect, useState } from "react";
import { VISITOR_TYPES, DEPARTMENTS, ID_TYPES } from "../constants.js";

const emptyForm = {
  firstName: "",
  lastName: "",
  contact: "",
  email: "",
  company: "",
  type: VISITOR_TYPES[0],
  purpose: "",
  employeeToVisit: "",
  department: "",
  date: "",
  time: "",
  endTime: "",
  idPresented: "",
};

export default function RegistrationTab({ visitors, editingId, actions, isAdmin, onDone }) {
  const [form, setForm] = useState(emptyForm);

  const isEditing = Boolean(editingId);

  // Load the record being edited (picked via the Visitor List's Edit
  // button), or reset to a blank form otherwise — this is the tab's one
  // source of truth for what it's editing.
  useEffect(() => {
    if (isEditing) {
      const item = visitors.find((v) => v.id === editingId);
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
    if (isAdmin) return; // Admin is monitoring-only for Visitor Management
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
      <h2>{isEditing ? "Edit Visitor Information" : "Visitor Information"}</h2>
      <form className="core-form" onSubmit={handleSubmit}>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="vFirstName">First Name</label>
            <input
              type="text"
              id="vFirstName"
              placeholder="First name..."
              required
              value={form.firstName}
              onChange={(e) => updateField("firstName", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="vLastName">Last Name</label>
            <input
              type="text"
              id="vLastName"
              placeholder="Last name..."
              required
              value={form.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="vContact">Contact Number</label>
            <input
              type="text"
              id="vContact"
              placeholder="09XX-XXX-XXXX"
              required
              value={form.contact}
              onChange={(e) => updateField("contact", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="vEmail">Email</label>
            <input
              type="email"
              id="vEmail"
              placeholder="name@example.com"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="vCompany">Company (optional)</label>
            <input
              type="text"
              id="vCompany"
              placeholder="Corporate affiliation..."
              value={form.company}
              onChange={(e) => updateField("company", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="vType">Visitor Type</label>
            <select id="vType" value={form.type} onChange={(e) => updateField("type", e.target.value)}>
              {VISITOR_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="vPurpose">Purpose of Visit</label>
          <input
            type="text"
            id="vPurpose"
            placeholder="e.g. Interview, Meeting, Inspection..."
            required
            value={form.purpose}
            onChange={(e) => updateField("purpose", e.target.value)}
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="vEmployee">Employee to Visit</label>
            <input
              type="text"
              id="vEmployee"
              placeholder="Employee name..."
              value={form.employeeToVisit}
              onChange={(e) => updateField("employeeToVisit", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="vDepartment">Department</label>
            <select
              id="vDepartment"
              value={form.department}
              onChange={(e) => updateField("department", e.target.value)}
            >
              <option value="">Select Department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="vDate">Date</label>
            <input
              type="date"
              id="vDate"
              required
              value={form.date}
              onChange={(e) => updateField("date", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="vTime">Start Time</label>
            <input
              type="time"
              id="vTime"
              required
              value={form.time}
              onChange={(e) => updateField("time", e.target.value)}
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="vEndTime">End Time (optional)</label>
          <input
            type="time"
            id="vEndTime"
            value={form.endTime}
            onChange={(e) => updateField("endTime", e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="vIdPresented">ID Presented</label>
          <select
            id="vIdPresented"
            value={form.idPresented}
            onChange={(e) => updateField("idPresented", e.target.value)}
          >
            <option value="">Select ID Type</option>
            {ID_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary">
          {isEditing ? "Save Changes" : "Submit"}
        </button>
      </form>
    </div>
  );
}
