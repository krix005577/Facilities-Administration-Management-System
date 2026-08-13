import { useEffect, useState } from "react";
import { useAuth } from "../../auth/useAuth.js";

const emptyForm = {
  applicant: "",
  department: "",
  facilityId: "",
  date: "",
  time: "",
  endTime: "",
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
  
  console.log("AUTH USER:", user);
  console.log("STORED USER:", localStorage.getItem("ismers_user"));
  console.log("STORED TOKEN:", localStorage.getItem("ismers_token"));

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
        facilityId: prefilled?.id
          ? String(prefilled.id)
          : "",
      });
    }
  }, [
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

    try {
      if (isEditing) {
        await actions.update(editingIndex, form);
      } else {
        await actions.add(form);
      }

      setForm({
        ...emptyForm,
        applicant: user?.name || "",
      });

      onDone();
    } catch (error) {
      // useReservations already handles the error message.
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

        <div className="form-group">
          <label htmlFor="resDate">
            Reservation Date
          </label>

          <input
            type="date"
            id="resDate"
            required
            value={form.date}
            onChange={(e) =>
              updateField("date", e.target.value)
            }
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="resTime">
              Start Time
            </label>

            <input
              type="time"
              id="resTime"
              required
              value={form.time}
              onChange={(e) =>
                updateField(
                  "time",
                  e.target.value
                )
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="resEndTime">
              End Time
            </label>

            <input
              type="time"
              id="resEndTime"
              required
              value={form.endTime}
              onChange={(e) =>
                updateField(
                  "endTime",
                  e.target.value
                )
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
        >
          {isEditing
            ? "Save Changes"
            : "Submit Reservation Request"}
        </button>
      </form>
    </div>
  );
}