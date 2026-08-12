import { useMemo } from "react";
import { useEmbeddedDataList } from "./useEmbeddedDataList.js";
import { JOB_ORDERS_KEY } from "./constants.js";
import { todayStr } from "./utils.js";

// Job Order shape:
// {
//   id, jobOrderNo, facility, building, reportedBy, dateRequested,
//   problem, priority, assignedBy, assignedTo, dueDate,
//   status: "Pending" | "Accepted" | "In Progress" | "Completed",
//   transferHistory: [{ from, to, reason, date }],
//   startTime, progressNotes, progressPhotos: [name],
//   report: { workPerformed, materialsUsed, findings, recommendation,
//             dateCompleted, beforePhoto, afterPhoto, signature } | null,
//   createdAt,
// }
export function useJobOrders() {
  const [jobOrders, setJobOrders] = useEmbeddedDataList(JOB_ORDERS_KEY);

  const actions = useMemo(
    () => ({
      // Admin: Create Job Order + Assign to Maintenance Staff in one step.
      // Caller supplies `id` and `jobOrderNo` (generated from the live
      // `jobOrders` list it already has as a prop) so this stays a plain
      // synchronous append with no dependence on setState update timing.
      create(fields) {
        const jobOrder = {
          id: fields.id,
          jobOrderNo: fields.jobOrderNo,
          facility: fields.facility,
          building: fields.building || "",
          reportedBy: fields.reportedBy || "",
          dateRequested: fields.dateRequested || todayStr(),
          problem: fields.problem || "",
          priority: fields.priority || "Medium",
          assignedBy: fields.assignedBy || "Admin",
          assignedTo: fields.assignedTo,
          dueDate: fields.dueDate || "",
          status: "Pending",
          transferHistory: [],
          startTime: "",
          progressNotes: "",
          progressPhotos: [],
          report: null,
          createdAt: new Date().toISOString(),
        };
        setJobOrders((prev) => [jobOrder, ...prev]);
        return jobOrder;
      },

      // Maintenance Staff: Accept Job Order. Pending -> Accepted.
      accept(id) {
        setJobOrders((prev) =>
          prev.map((jo) => (jo.id === id && jo.status === "Pending" ? { ...jo, status: "Accepted" } : jo))
        );
      },

      // Maintenance Staff: Transfer Job Order to another staff member.
      // Keeps status as-is (usually Pending) but re-assigns and logs why.
      transfer(id, { to, reason }) {
        setJobOrders((prev) =>
          prev.map((jo) =>
            jo.id === id
              ? {
                  ...jo,
                  assignedTo: to,
                  transferHistory: [
                    ...jo.transferHistory,
                    { from: jo.assignedTo, to, reason: reason || "", date: new Date().toISOString() },
                  ],
                }
              : jo
          )
        );
      },

      // Maintenance Staff: Start Maintenance. Accepted -> In Progress.
      start(id, { startTime, notes }) {
        setJobOrders((prev) =>
          prev.map((jo) =>
            jo.id === id && jo.status === "Accepted"
              ? { ...jo, status: "In Progress", startTime: startTime || "", progressNotes: notes || "" }
              : jo
          )
        );
      },

      // Maintenance Staff: Update Progress while In Progress (notes/photos).
      updateProgress(id, { notes, photos }) {
        setJobOrders((prev) =>
          prev.map((jo) =>
            jo.id === id
              ? {
                  ...jo,
                  progressNotes: notes ?? jo.progressNotes,
                  progressPhotos: photos ? [...jo.progressPhotos, ...photos] : jo.progressPhotos,
                }
              : jo
          )
        );
      },

      // Maintenance Staff: Complete Maintenance + Submit Maintenance Report.
      // In Progress -> Completed.
      complete(id, report) {
        setJobOrders((prev) =>
          prev.map((jo) =>
            jo.id === id
              ? {
                  ...jo,
                  status: "Completed",
                  report: { dateCompleted: todayStr(), ...report },
                }
              : jo
          )
        );
      },
    }),
    [setJobOrders]
  );

  return [jobOrders, actions];
}
