import { useEffect, useState } from "react";
import { useAuth } from "../../auth/useAuth.js";

const emptyForm = {
  applicant: "",
  department: "",
  facilityId: "",
  startDateTime: "",
  endDateTime: "",
  participants: "",
  purpose: "",
  remarks: "",
};

export default function NewReservationTab({
  reservations,
  actions,
  editingIndex,
  prefillFacility,
  facilities,
  onDone,
}) {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isFacilityPickerOpen, setIsFacilityPickerOpen] =
    useState(false);
  const [facilitySearch, setFacilitySearch] = useState("");
  const [facilityCategory, setFacilityCategory] = useState("");
  const minDateTime = new Date().toISOString().slice(0, 16);

  const isEditing =
    editingIndex !== null && editingIndex !== undefined;

  useEffect(() => {
    if (isEditing) {
      const item = reservations.find(
        (reservation) => reservation.id === editingIndex
      );

      if (item) {
        setForm({
          ...emptyForm,
          ...item,
          facilityId: String(item.facilityId || ""),
          startDateTime:
            item.date && item.time
              ? `${item.date}T${String(item.time).slice(0, 5)}`
              : "",
          endDateTime:
            item.date && item.endTime
              ? `${item.date}T${String(item.endTime).slice(0, 5)}`
              : "",
          applicant: user?.name || item.applicant || "",
        });
      }
    } else {
      const prefilled = facilities?.find(
        (facility) => facility.name === prefillFacility
      );

      setForm({
        ...emptyForm,
        applicant: user?.name || "",
        facilityId: prefilled?.id ? String(prefilled.id) : "",
      });
    }
  }, [
    isEditing,
    editingIndex,
    prefillFacility,
    facilities,
    user,
    reservations,
  ]);

  function updateField(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

    const selectedFacility = facilities?.find(
    (facility) =>
      String(facility.id) === String(form.facilityId)
  );

  const facilityCategories = [
    ...new Set(
      (facilities || [])
        .filter((facility) => facility.status === "Available")
        .map((facility) => facility.category)
        .filter(Boolean)
    ),
  ];

  const participantCount = Number(form.participants) || 0;

  const facilityPickerResults = (facilities || [])
    .filter((facility) => facility.status === "Available")
    .filter((facility) => {
      const searchableText = [
        facility.name,
        facility.category,
        facility.location,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(
        facilitySearch.toLowerCase()
      );
    })
    .filter(
      (facility) =>
        !facilityCategory ||
        facility.category === facilityCategory
    )
    .filter((facility) => {
      if (!participantCount) return true;

      const capacity = Number(facility.capacity);

      return Number.isFinite(capacity) &&
        capacity >= participantCount;
    })
    .sort((a, b) => {
      if (!participantCount) {
        return a.name.localeCompare(b.name);
      }

      return (
        Number(a.capacity) - participantCount -
        (Number(b.capacity) - participantCount)
      );
    });

  function selectFacility(facility) {
    updateField("facilityId", String(facility.id));
    setIsFacilityPickerOpen(false);
    setFacilitySearch("");
    setFacilityCategory("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.facilityId) {
      alert("Please select a facility.");
      return;
    }

    if (!form.startDateTime || !form.endDateTime) {
      alert("Please select both start and end date & time.");
      return;
    }

    const [date, time] = form.startDateTime.split("T");
    const [endDate, endTime] = form.endDateTime.split("T");

    if (date !== endDate) {
      alert("Start Date & Time and End Date & Time must be on the same date.");
      return;
    }

    const now = new Date();
    const startDateTime = new Date(form.startDateTime);
    const endDateTime = new Date(form.endDateTime);

    if (startDateTime < now) {
      alert("Reservation date and time cannot be in the past.");
      return;
    }

    if (endDateTime <= startDateTime) {
      alert("End Date & Time must be later than Start Date & Time.");
      return;
    }

    const reservationFields = {
      ...form,
      date,
      time,
      endTime,
    };

    try {
      setIsSubmitting(true);

      if (isEditing) {
        await actions.update(editingIndex, reservationFields);
      } else {
        await actions.add(reservationFields);
      }

      setForm({
        ...emptyForm,
        applicant: user?.name || "",
      });

      onDone();
    } catch (error) {
      // useReservations already handles the error message.
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="card-panel reservation-form-panel">
      <div className="reservation-form-header">
        <div>
          <span className="reservation-form-eyebrow">
            {isEditing
              ? "Reservation Update"
              : "Facility Reservation"}
          </span>

          <h2>
            {isEditing
              ? "Modify Reservation"
              : "Create a New Reservation"}
          </h2>

          <p>
            Select a facility, provide the schedule, and submit your request
            for approval.
          </p>
        </div>

        <span className="reservation-form-status">
          {isEditing ? "Editing Request" : "New Request"}
        </span>
      </div>

      <form
        className="core-form reservation-form"
        onSubmit={handleSubmit}
      >
        <div className="reservation-requester-card">
          <div className="reservation-requester-avatar">
            {(user?.name || "HR")
              .trim()
              .charAt(0)
              .toUpperCase()}
          </div>

          <div className="reservation-requester-details">
            <span>Reservation will be submitted by</span>
            <strong>{user?.name || "HR User"}</strong>
            <small>
              {user?.department || "Human Resources"}
            </small>
          </div>

          <span className="reservation-requester-badge">
            Auto-filled
          </span>
        </div>

                <div className="form-group">
          <div className="reservation-facility-heading">
            <div>
              <label>Facility</label>
              <p>
                Search and select the most suitable available facility.
              </p>
            </div>
          </div>

          {selectedFacility ? (
            <div className="selected-facility-summary">
              <div className="selected-facility-image">
                {selectedFacility.image ? (
                  <img
                    src={selectedFacility.image}
                    alt={selectedFacility.name}
                  />
                ) : (
                  <span>
                    {selectedFacility.name
                      ?.trim()
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                )}
              </div>

              <div className="selected-facility-details">
                <strong>{selectedFacility.name}</strong>
                <span>
                  {selectedFacility.category || "General Facility"}
                </span>
                <small>
                  📍 {selectedFacility.location || "Location not specified"}
                  {" · "}
                  👥 {selectedFacility.capacity || "—"} people
                </small>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsFacilityPickerOpen(true)}
              >
                Change Facility
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="select-facility-button"
              onClick={() => setIsFacilityPickerOpen(true)}
            >
              <span className="select-facility-button-icon">+</span>

              <span>
                <strong>Search and Select Facility</strong>
                <small>
                  Filter by facility name, category, location, or capacity.
                </small>
              </span>
            </button>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="resStartDateTime">
              Start Date & Time
            </label>

            <input
              type="datetime-local"
              id="resStartDateTime"
              min={minDateTime}
              required
              value={form.startDateTime}
              onChange={(e) =>
                updateField("startDateTime", e.target.value)
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="resEndDateTime">
              End Date & Time
            </label>

            <input
              type="datetime-local"
              id="resEndDateTime"
              min={form.startDateTime || minDateTime}
              required
              value={form.endDateTime}
              onChange={(e) =>
                updateField("endDateTime", e.target.value)
              }
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="resParticipants">
            Expected Participants
          </label>

          <input
            type="number"
            id="resParticipants"
            min="1"
            placeholder="e.g. 8"
            value={form.participants}
            onChange={(e) =>
              updateField(
                "participants",
                e.target.value
              )
            }
          />
        </div>

        <div className="form-group">
          <label htmlFor="resPurpose">
            Purpose
          </label>

          <textarea
            id="resPurpose"
            rows={3}
            placeholder="State purpose of reservation..."
            required
            value={form.purpose}
            onChange={(e) =>
              updateField(
                "purpose",
                e.target.value
              )
            }
          />
        </div>

        <div className="form-group">
          <label htmlFor="resRemarks">
            Remarks
          </label>

          <textarea
            id="resRemarks"
            rows={2}
            placeholder="Optional remarks..."
            value={form.remarks}
            onChange={(e) =>
              updateField(
                "remarks",
                e.target.value
              )
            }
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? isEditing
              ? "Saving Changes..."
              : "Submitting..."
            : isEditing
              ? "Save Changes"
              : "Submit Reservation Request"}
        </button>
      </form>

      {isFacilityPickerOpen && (
        <div
          className="facility-picker-overlay"
          onMouseDown={() => setIsFacilityPickerOpen(false)}
        >
          <div
            className="facility-picker-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="facilityPickerTitle"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="facility-picker-header">
              <div>
                <h3 id="facilityPickerTitle">Select a Facility</h3>
                <p>
                  {participantCount
                    ? `Showing facilities that can accommodate at least ${participantCount} participants.`
                    : "Use search or filters to find a facility."}
                </p>
              </div>

              <button
                type="button"
                className="facility-picker-close"
                onClick={() => setIsFacilityPickerOpen(false)}
                aria-label="Close facility picker"
              >
                ×
              </button>
            </div>

            <div className="facility-picker-filters">
              <input
                type="search"
                placeholder="Search facility or location..."
                value={facilitySearch}
                onChange={(e) => setFacilitySearch(e.target.value)}
              />

              <select
                value={facilityCategory}
                onChange={(e) =>
                  setFacilityCategory(e.target.value)
                }
              >
                <option value="">All categories</option>

                {facilityCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="facility-picker-results">
              {facilityPickerResults.length > 0 ? (
                facilityPickerResults.map((facility) => (
                  <button
                    key={facility.id}
                    type="button"
                    className="facility-picker-card"
                    onClick={() => selectFacility(facility)}
                  >
                    <div className="facility-picker-card-image">
                      {facility.image ? (
                        <img
                          src={facility.image}
                          alt={facility.name}
                        />
                      ) : (
                        <span>
                          {facility.name
                            ?.trim()
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="facility-picker-card-content">
                      <strong>{facility.name}</strong>
                      <span>
                        {facility.category || "General Facility"}
                      </span>
                      <small>
                        📍 {facility.location || "Location not specified"}
                      </small>
                      <small>
                        👥 {facility.capacity || "—"} people
                      </small>

                      {facility.availableHours && (
                        <small>
                          Available: {facility.availableHours}
                        </small>
                      )}
                    </div>
                  </button>
                ))
              ) : (
                <div className="facility-picker-empty">
                  No available facilities match your filters.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
