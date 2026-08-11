import { useEffect, useState } from "react";

const CATEGORY_OPTIONS = [
  "Meeting Room",
  "Conference Hall",
  "Classroom",
  "Sports",
  "Auditorium",
  "Laboratory",
  "Office",
  "Other",
];

const emptyForm = {
  name: "",
  category: CATEGORY_OPTIONS[0],
  description: "",
  location: "",
  capacity: "",
  availableHours: "",
  image: "",
  equipment: "",
  status: "Available",
};

export default function FacilityFormModal({ mode, facility, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const isEdit = mode === "edit";

  // Load the facility being edited (picked via the list's Edit button),
  // or reset to a blank form when opened in add mode.
  useEffect(() => {
    if (isEdit && facility) {
      setForm({ ...emptyForm, ...facility, capacity: facility.capacity === "—" ? "" : facility.capacity });
    } else {
      setForm(emptyForm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, facility]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    updateField("image", file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      alert("Facility name is required");
      return;
    }
    onSubmit(form);
  }

  return (
    <div className="modal-overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>{isEdit ? `Edit Facility — ${facility?.id}` : "Add New Facility"}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="core-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="facName">Facility Name</label>
                  <input
                    type="text"
                    id="facName"
                    placeholder="e.g., Conference Room A"
                    required
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                </div>
                {!isEdit && (
                  <div className="form-group">
                    <label htmlFor="facCategory">Facility Category</label>
                    <select
                      id="facCategory"
                      value={form.category}
                      onChange={(e) => updateField("category", e.target.value)}
                    >
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="facDescription">Description</label>
                <textarea
                  id="facDescription"
                  rows={3}
                  placeholder="Brief description of the facility..."
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                />
              </div>

              <div className="form-row">
                {!isEdit && (
                  <div className="form-group">
                    <label htmlFor="facLocation">Location</label>
                    <input
                      type="text"
                      id="facLocation"
                      placeholder="e.g., 2nd Floor"
                      value={form.location}
                      onChange={(e) => updateField("location", e.target.value)}
                    />
                  </div>
                )}
                <div className="form-group">
                  <label htmlFor="facCapacity">Capacity</label>
                  <input
                    type="number"
                    id="facCapacity"
                    min="1"
                    placeholder="e.g., 30 (leave blank for unlimited)"
                    value={form.capacity}
                    onChange={(e) => updateField("capacity", e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="facHours">{isEdit ? "Schedule (Available Hours)" : "Available Hours"}</label>
                <input
                  type="text"
                  id="facHours"
                  placeholder="e.g., 8:00 AM - 6:00 PM"
                  value={form.availableHours}
                  onChange={(e) => updateField("availableHours", e.target.value)}
                />
              </div>

              {!isEdit && (
                <div className="form-group">
                  <label htmlFor="facEquipment">Equipment Included</label>
                  <input
                    type="text"
                    id="facEquipment"
                    placeholder="e.g., Projector, Whiteboard, Wi-Fi"
                    value={form.equipment}
                    onChange={(e) => updateField("equipment", e.target.value)}
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="facImage">Facility Image</label>
                <input type="file" id="facImage" accept="image/*" onChange={handleImageChange} />
                {form.image && (
                  <img
                    src={
                      form.image instanceof File
                        ? URL.createObjectURL(form.image)
                        : form.image
                    }
                    alt="Facility preview"
                    style={{
                      marginTop: 8,
                      width: 140,
                      height: 100,
                      objectFit: "cover",
                      borderRadius: 6,
                      border: "1px solid var(--border-color)",
                    }}
                  />
                )}
              </div>

              <div className="form-group">
                <label htmlFor="facStatus">Status</label>
                <select id="facStatus" value={form.status} onChange={(e) => updateField("status", e.target.value)}>
                  <option>Available</option>
                  <option>Under Maintenance</option>
                  <option>Unavailable</option>
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEdit ? "Save Changes" : "Add Facility"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
