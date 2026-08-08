import { useMemo } from "react";
import { useLocalStorageList } from "./useLocalStorageList.js";
import { MAINTENANCE_KEY, MAINTENANCE_STATUSES } from "./constants.js";
import { generateId, todayStr } from "./utils.js";

// Enhanced Maintenance record shape:
// {
//   id, facility, cause,
//   status: "Under Review" | "Scheduled" | "In Progress" | "Completed",
//   date,          // date of the CURRENT status — kept in sync with
//                   // statusDates[status]. This is also the field the
//                   // legacy dashboard (public/legacy-script.js) and
//                   // facilityStatusFor()/AvailabilityTab already read,
//                   // so it has to keep meaning "the relevant active date".
//   statusDates: { "Under Review": "", "Scheduled": "", "In Progress": "", "Completed": "" },
//   
//   // NEW FIELDS FOR ENHANCED MAINTENANCE
//   priority: "High" | "Medium" | "Low",
//   maintenanceType: "Preventive" | "Corrective" | "Emergency",
//   assignedTo: "",                    // maintenance staff member name
//   scheduledDate: "",                 // planned maintenance date
//   downtime: 0,                       // hours/days unavailable
//   downtimeStart: "",                 // when facility became unavailable
//   downtimeEnd: "",                   // when facility became available
//   jobOrderId: "",                    // linked job order reference
// }
//
// Fills in any fields missing from older/partial records (entries created
// before the cause + per-stage dates existed) so the UI never has to guard
// against undefined.
function normalize(list) {
  if (!Array.isArray(list)) return [];
  return list.map((m) => {
    const status = MAINTENANCE_STATUSES.includes(m.status) ? m.status : "Scheduled";
    const statusDates = { "Under Review": "", "Scheduled": "", "In Progress": "", "Completed": "", ...m.statusDates };
    if (!statusDates[status]) statusDates[status] = m.date || todayStr();
    return {
      id: m.id,
      facility: m.facility,
      cause: m.cause || "",
      status,
      date: statusDates[status],
      statusDates,
      priority: m.priority || "Medium",
      maintenanceType: m.maintenanceType || "Corrective",
      assignedTo: m.assignedTo || "",
      scheduledDate: m.scheduledDate || "",
      downtime: m.downtime || 0,
      downtimeStart: m.downtimeStart || "",
      downtimeEnd: m.downtimeEnd || "",
      jobOrderId: m.jobOrderId || "",
    };
  });
}

export function useMaintenance() {
  const [rawMaintenance, setMaintenance] = useLocalStorageList(MAINTENANCE_KEY);
  
  const maintenance = useMemo(() => normalize(rawMaintenance), [rawMaintenance]);

  const actions = useMemo(
    () => ({
      add(fields) {
        const status = fields.status || "Under Review";
        const date = fields.date || todayStr();
        setMaintenance((prev) => [
          ...prev,
          {
            id: generateId("mt"),
            facility: fields.facility,
            cause: fields.cause || "",
            status,
            date,
            statusDates: { "Under Review": "", "Scheduled": "", "In Progress": "", "Completed": "", [status]: date },
            priority: fields.priority || "Medium",
            maintenanceType: fields.maintenanceType || "Corrective",
            assignedTo: fields.assignedTo || "",
            scheduledDate: fields.scheduledDate || "",
            downtime: fields.downtime || 0,
            downtimeStart: fields.downtimeStart || "",
            downtimeEnd: fields.downtimeEnd || "",
            jobOrderId: fields.jobOrderId || "",
          },
        ]);
      },

      // Move a maintenance entry to a new stage, recording the date it
      // entered that stage while keeping every earlier stage's date intact
      // — this is what builds the Under Review / Scheduled / In Progress /
      // Completed timeline shown in the facility's maintenance details.
      updateStatus(id, status, date) {
        const effectiveDate = date || todayStr();
        setMaintenance((prev) =>
          normalize(prev).map((m) =>
            m.id === id
              ? {
                  ...m,
                  status,
                  date: effectiveDate,
                  statusDates: { ...m.statusDates, [status]: effectiveDate },
                }
              : m
          )
        );
      },

      remove(id) {
        setMaintenance((prev) => prev.filter((m) => m.id !== id));
      },

      // Update specific fields of a maintenance record
      updateField(id, field, value) {
        setMaintenance((prev) =>
          normalize(prev).map((m) =>
            m.id === id ? { ...m, [field]: value } : m
          )
        );
      },

      // Update multiple fields at once
      updateFields(id, fields) {
        setMaintenance((prev) =>
          normalize(prev).map((m) =>
            m.id === id ? { ...m, ...fields } : m
          )
        );
      },
    }),
    [setMaintenance]
  );

  // Helper to check if a maintenance entry is overdue
  const isOverdue = (maintenance, entry) => {
    if (entry.status === "Completed") return false;
    if (!entry.scheduledDate) return false;
    return entry.scheduledDate < todayStr();
  };

  return [maintenance, actions, { isOverdue }];
}
