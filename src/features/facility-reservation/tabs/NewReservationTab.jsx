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

  async function handleSubmit(e) {
    e.preventDefault();
    
    const [date, time] = form.startDateTime.split("T");
    const [endDate, endTime] = form.endDateTime.split("T");

    if (date !== endDate) {
      alert("Start Date & Time and End Date & Time must be on the same date.");
      return;
    }

    if (form.endDateTime <= form.startDateTime) {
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
    <div className="card-panel">
      <h2>
        {isEditing
          ? "Modify Reservation"
          : "New Reservation"}
      </h2>

      <form
        className="core-form"
        onSubmit={handleSubmit}
      >
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="resApplicant">
              Requested By
            </label>

            <input
              type="text"
              id="resApplicant"
              value={user?.name || form.applicant}
              readOnly
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="resDepartment">
              Department
            </label>

            <input
              type="text"
              id="resDepartment"
              placeholder="e.g. HR Department"
              value={form.department}
              onChange={(e) =>
                updateField(
                  "department",
                  e.target.value
                )
              }
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="resFacility">
            Facility
          </label>

          <select
            id="resFacility"
            value={form.facilityId}
            onChange={(e) =>
              updateField(
                "facilityId",
                e.target.value
              )
            }
            required
          >
            <option value="">
              Select a facility
            </option>

            {facilities
              ?.filter(
                (facility) =>
                  !facility.is_archived
              )
              .map((facility) => (
                <option
                  key={facility.id}
                  value={facility.id}
                >
                  {facility.name}
                </option>
              ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="resStartDateTime">
              Start Date & Time
            </label>

            <input
              type="datetime-local"
              id="resStartDateTime"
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
    </div>
  );
}