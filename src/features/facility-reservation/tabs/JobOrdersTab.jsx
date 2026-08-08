import { useMemo, useState } from "react";
import { FACILITY_INFO, JOB_PRIORITIES, MAINTENANCE_STAFF_ROSTER } from "../constants.js";
import { formatDisplayDate, generateId, todayStr } from "../utils.js";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import JobOrderDetailsModal from "../JobOrderDetailsModal.jsx";
import MaintenanceReportModal from "../MaintenanceReportModal.jsx";

const emptyForm = {
  facility: FACILITY_INFO[0]?.name || "",
  building: "",
  reportedBy: "",
  dateRequested: todayStr(),
  problem: "",
  priority: "Medium",
  assignedTo: MAINTENANCE_STAFF_ROSTER[0],
  dueDate: "",
};

function StatusBadge({ status }) {
  return <span className={`badge-status ${status.toLowerCase().replace(/\s+/g, "-")}`}>{status}</span>;
}

function PriorityBadge({ priority }) {
  return <span className={`badge-priority ${priority.toLowerCase()}`}>{priority}</span>;
}

// -----------------------------------------------------------------------
// Admin view: monitor facilities, create + assign job orders, watch every
// job order through to completion.
// -----------------------------------------------------------------------
function AdminJobOrders({ jobOrders, jobOrderActions, maintenance, notifications, notificationActions }) {
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewing, setViewing] = useState(null);

  const dueForMaintenance = useMemo(() => {
    const today = todayStr();
    return maintenance.filter((m) => m.status === "Scheduled" && m.date >= today).slice(0, 5);
  }, [maintenance]);

  const filtered = useMemo(() => {
    return jobOrders
      .filter(
        (jo) =>
          !search ||
          `${jo.jobOrderNo} ${jo.facility} ${jo.assignedTo}`.toLowerCase().includes(search.toLowerCase())
      )
      .filter((jo) => !statusFilter || jo.status === statusFilter);
  }, [jobOrders, search, statusFilter]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  const adminNotifications = notifications.filter((n) => n.recipient === "admin");
  const unreadCount = adminNotifications.filter((n) => !n.read).length;

  function handleSubmit(e) {
    e.preventDefault();
    const id = generateId("jo");
    const jobOrderNo = `JO-${String(jobOrders.length + 1).padStart(3, "0")}`;
    jobOrderActions.create({ ...form, id, jobOrderNo, assignedBy: "Admin" });
    notificationActions.notify(form.assignedTo, {
      jobOrderId: id,
      jobOrderNo,
      facility: form.facility,
      message: `You have received a new maintenance job order for ${form.facility}${
        form.building ? " — " + form.building : ""
      }.`,
    });
    setForm(emptyForm);
  }

  return (
    <>
      {dueForMaintenance.length > 0 && (
        <div className="card-panel">
          <h2>Facilities Due for Maintenance</h2>
          <ul className="activity-list">
            {dueForMaintenance.map((m) => (
              <li key={m.id}>
                <strong>{m.facility}</strong> — scheduled {formatDisplayDate(m.date)}{" "}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ marginLeft: 8 }}
                  onClick={() => setForm((f) => ({ ...f, facility: m.facility }))}
                >
                  Use in Job Order
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card-panel">
        <h2>Create Job Order</h2>
        <form className="core-form form-inline" onSubmit={handleSubmit} style={{ flexWrap: "wrap" }}>
          <div className="form-group" style={{ flex: "1 1 220px" }}>
            <label>Facility</label>
            <select value={form.facility} onChange={(e) => setForm((f) => ({ ...f, facility: e.target.value }))}>
              {FACILITY_INFO.map((f) => (
                <option key={f.name}>{f.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ flex: "1 1 160px" }}>
            <label>Building</label>
            <input
              type="text"
              placeholder="e.g. Main Building"
              value={form.building}
              onChange={(e) => setForm((f) => ({ ...f, building: e.target.value }))}
            />
          </div>
          <div className="form-group" style={{ flex: "1 1 160px" }}>
            <label>Reported By</label>
            <input
              type="text"
              value={form.reportedBy}
              onChange={(e) => setForm((f) => ({ ...f, reportedBy: e.target.value }))}
            />
          </div>
          <div className="form-group" style={{ flex: "1 1 150px" }}>
            <label>Date Requested</label>
            <input
              type="date"
              value={form.dateRequested}
              onChange={(e) => setForm((f) => ({ ...f, dateRequested: e.target.value }))}
            />
          </div>
          <div className="form-group" style={{ flex: "1 1 100%" }}>
            <label>Problem Description</label>
            <textarea
              rows={2}
              required
              value={form.problem}
              onChange={(e) => setForm((f) => ({ ...f, problem: e.target.value }))}
            />
          </div>
          <div className="form-group" style={{ flex: "1 1 130px" }}>
            <label>Priority</label>
            <select value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}>
              {JOB_PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ flex: "1 1 180px" }}>
            <label>Assign To (Maintenance Staff)</label>
            <select value={form.assignedTo} onChange={(e) => setForm((f) => ({ ...f, assignedTo: e.target.value }))}>
              {MAINTENANCE_STAFF_ROSTER.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ flex: "1 1 150px" }}>
            <label>Due Date</label>
            <input
              type="date"
              required
              value={form.dueDate}
              onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Create &amp; Assign Job Order
          </button>
        </form>
      </div>

      <div className="card-panel">
        <div className="toolbar-row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>All Job Orders</h2>
          {adminNotifications.length > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => notificationActions.markAllRead("admin")}>
              {unreadCount > 0 ? `${unreadCount} new` : "No new"} updates — mark all read
            </button>
          )}
        </div>
        <div className="toolbar-row">
          <div className="search-box" style={{ width: 260 }}>
            <input
              type="text"
              placeholder="Search job order no., facility, or staff..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="category-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option>Pending</option>
            <option>Accepted</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </div>
        <div className="table-container">
          <table className="core-table">
            <thead>
              <tr>
                <th>Job Order No.</th>
                <th>Facility</th>
                <th>Assigned To</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No job orders match your search.
                  </td>
                </tr>
              ) : (
                visible.map((jo) => (
                  <tr key={jo.id}>
                    <td>
                      <strong>{jo.jobOrderNo}</strong>
                    </td>
                    <td>{jo.facility}</td>
                    <td>{jo.assignedTo}</td>
                    <td>
                      <PriorityBadge priority={jo.priority} />
                    </td>
                    <td>
                      <StatusBadge status={jo.status} />
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => setViewing(jo)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
      </div>

      {viewing && (
        <JobOrderDetailsModal
          jobOrder={viewing}
          isMaintenanceStaff={false}
          currentStaff={null}
          staffRoster={MAINTENANCE_STAFF_ROSTER}
          onClose={() => setViewing(null)}
          onAccept={() => {}}
          onTransfer={() => {}}
          onStart={() => {}}
          onUpdateProgress={() => {}}
          onOpenReport={() => {}}
        />
      )}
    </>
  );
}

// -----------------------------------------------------------------------
// Maintenance Staff view: dashboard, notifications, job orders, history.
// -----------------------------------------------------------------------
function StaffJobOrders({
  jobOrders,
  jobOrderActions,
  notifications,
  notificationActions,
  currentStaff,
  setCurrentStaff,
}) {
  const [view, setView] = useState("jobs"); // "jobs" | "history"
  const [jobView, setJobView] = useState("all"); // "all" | "mine"
  const [viewing, setViewing] = useState(null);
  const [reporting, setReporting] = useState(null);
  const [search, setSearch] = useState("");

  const mine = useMemo(() => jobOrders.filter((jo) => jo.assignedTo === currentStaff), [jobOrders, currentStaff]);

  const counts = useMemo(
    () => ({
      total: mine.length,
      pending: mine.filter((j) => j.status === "Pending").length,
      accepted: mine.filter((j) => j.status === "Accepted").length,
      ongoing: mine.filter((j) => j.status === "In Progress").length,
      completed: mine.filter((j) => j.status === "Completed").length,
    }),
    [mine]
  );

  const myNotifications = useMemo(
    () => notifications.filter((n) => n.recipient === currentStaff && !n.read),
    [notifications, currentStaff]
  );

  const active = mine.filter((j) => j.status !== "Completed");
  const history = mine.filter((j) => j.status === "Completed");
  
  const allActive = jobOrders.filter((j) => j.status !== "Completed");
  const allHistory = jobOrders.filter((j) => j.status === "Completed");

  const filtered = useMemo(() => {
    const source = jobView === "all" 
      ? (view === "jobs" ? allActive : allHistory)
      : (view === "jobs" ? active : history);
    return source.filter((jo) => !search || `${jo.jobOrderNo} ${jo.facility} ${jo.assignedTo} ${jo.problem}`.toLowerCase().includes(search.toLowerCase()));
  }, [view, jobView, active, history, allActive, allHistory, search]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  function openFromNotification(n) {
    notificationActions.markRead(n.id);
    const jo = jobOrders.find((j) => j.id === n.jobOrderId);
    if (jo) setViewing(jo);
  }

  function handleAccept(id) {
    jobOrderActions.accept(id);
  }

  function handleTransfer(id, { to, reason }) {
    jobOrderActions.transfer(id, { to, reason });
    const jo = jobOrders.find((j) => j.id === id);
    notificationActions.notify(to, {
      jobOrderId: id,
      jobOrderNo: jo?.jobOrderNo,
      facility: jo?.facility,
      message: `Job order ${jo?.jobOrderNo} for ${jo?.facility} was transferred to you by ${currentStaff}.`,
    });
    notificationActions.notify("admin", {
      jobOrderId: id,
      jobOrderNo: jo?.jobOrderNo,
      facility: jo?.facility,
      message: `Job order ${jo?.jobOrderNo} was transferred from ${currentStaff} to ${to}.`,
    });
  }

  function handleStart(id, fields) {
    jobOrderActions.start(id, fields);
  }

  function handleUpdateProgress(id, fields) {
    jobOrderActions.updateProgress(id, fields);
  }

  function handleOpenReport(jo) {
    setViewing(null);
    setReporting(jo);
  }

  function handleSubmitReport(id, report) {
    jobOrderActions.complete(id, report);
    const jo = jobOrders.find((j) => j.id === id);
    notificationActions.notify("admin", {
      jobOrderId: id,
      jobOrderNo: jo?.jobOrderNo,
      facility: jo?.facility,
      message: `${currentStaff} completed job order ${jo?.jobOrderNo} for ${jo?.facility}.`,
    });
  }

  return (
    <>
      <div className="card-panel">
        <div className="toolbar-row" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>Maintenance Staff Dashboard</h2>
          <div className="form-group" style={{ margin: 0, minWidth: 220 }}>
            <label style={{ fontSize: 11 }}>Working as</label>
            <select value={currentStaff} onChange={(e) => setCurrentStaff(e.target.value)}>
              {MAINTENANCE_STAFF_ROSTER.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-title">Total Assigned</div>
            <div className="kpi-value">{counts.total}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-title">Pending</div>
            <div className="kpi-value warning">{counts.pending}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-title">Accepted</div>
            <div className="kpi-value">{counts.accepted}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-title">Ongoing Maintenance</div>
            <div className="kpi-value">{counts.ongoing}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-title">Completed</div>
            <div className="kpi-value positive">{counts.completed}</div>
          </div>
        </div>
      </div>

      <div className="card-panel">
        <h2>Notifications</h2>
        {myNotifications.length === 0 ? (
          <p style={{ color: "var(--text-muted)" }}>No new notifications.</p>
        ) : (
          <ul className="timeline-list">
            {myNotifications.map((n) => (
              <li key={n.id} className="timeline-pending">
                <strong>New Job Order</strong> — {n.message}{" "}
                <button className="btn btn-secondary btn-sm" style={{ marginLeft: 8 }} onClick={() => openFromNotification(n)}>
                  View
                </button>
                {jobOrders.find((j) => j.id === n.jobOrderId)?.status === "Pending" && (
                  <>
                    <button
                      className="btn btn-primary btn-sm"
                      style={{ marginLeft: 6 }}
                      onClick={() => {
                        notificationActions.markRead(n.id);
                        handleAccept(n.jobOrderId);
                      }}
                    >
                      Accept
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      style={{ marginLeft: 6 }}
                      onClick={() => openFromNotification(n)}
                    >
                      Transfer
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card-panel">
        <div className="toolbar-row" style={{ justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
          <div className="tab-pill-group" style={{ display: "flex", gap: "8px" }}>
            <div>
              <button
                type="button"
                className={`btn btn-sm ${view === "jobs" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setView("jobs")}
              >
                Job Orders
              </button>{" "}
              <button
                type="button"
                className={`btn btn-sm ${view === "history" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setView("history")}
              >
                Maintenance History
              </button>
            </div>
            <div style={{ borderLeft: "1px solid var(--border-color)", paddingLeft: "8px" }}>
              <button
                type="button"
                className={`btn btn-sm ${jobView === "all" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setJobView("all")}
                title="View all job orders created by Admin/HR"
              >
                All Jobs
              </button>{" "}
              <button
                type="button"
                className={`btn btn-sm ${jobView === "mine" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setJobView("mine")}
                title="View only jobs assigned to you"
              >
                My Jobs ({mine.length})
              </button>
            </div>
          </div>
          <div className="search-box" style={{ width: 240 }}>
            <input
              type="text"
              placeholder="Search facility, order no., or problem..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="table-container">
          <table className="core-table">
            <thead>
              <tr>
                <th>Job Order No.</th>
                <th>Facility</th>
                <th>Problem</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    {view === "jobs" ? "No active job orders." : "No completed maintenance yet."}
                  </td>
                </tr>
              ) : (
                visible.map((jo) => (
                  <tr key={jo.id}>
                    <td>
                      <strong>{jo.jobOrderNo}</strong>
                    </td>
                    <td>{jo.facility}</td>
                    <td>{jo.problem}</td>
                    <td>
                      <PriorityBadge priority={jo.priority} />
                    </td>
                    <td>
                      <StatusBadge status={jo.status} />
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => setViewing(jo)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pager page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
      </div>

      {viewing && (
        <JobOrderDetailsModal
          jobOrder={viewing}
          isMaintenanceStaff
          currentStaff={currentStaff}
          staffRoster={MAINTENANCE_STAFF_ROSTER}
          onClose={() => setViewing(null)}
          onAccept={handleAccept}
          onTransfer={handleTransfer}
          onStart={handleStart}
          onUpdateProgress={handleUpdateProgress}
          onOpenReport={handleOpenReport}
        />
      )}

      {reporting && (
        <MaintenanceReportModal jobOrder={reporting} onClose={() => setReporting(null)} onSubmit={handleSubmitReport} />
      )}
    </>
  );
}

export default function JobOrdersTab({
  isAdmin,
  isHR,
  isMaintenanceStaff,
  jobOrders,
  jobOrderActions,
  maintenance,
  notifications,
  notificationActions,
  currentStaff,
  setCurrentStaff,
}) {
  // ADMIN and HR both get the admin view for job orders management
  if (isAdmin || isHR) {
    return (
      <AdminJobOrders
        jobOrders={jobOrders}
        jobOrderActions={jobOrderActions}
        maintenance={maintenance}
        notifications={notifications}
        notificationActions={notificationActions}
      />
    );
  }
  if (isMaintenanceStaff) {
    return (
      <StaffJobOrders
        jobOrders={jobOrders}
        jobOrderActions={jobOrderActions}
        notifications={notifications}
        notificationActions={notificationActions}
        currentStaff={currentStaff}
        setCurrentStaff={setCurrentStaff}
      />
    );
  }
  return null;
}
