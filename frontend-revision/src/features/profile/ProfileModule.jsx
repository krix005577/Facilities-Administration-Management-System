import { useState } from "react";
import { useCurrentRole } from "./useCurrentRole.js";
import { useCurrentStaff } from "./useCurrentStaff.js";
import { PROFILE_PRESETS, MAINTENANCE_STAFF_ROSTER, MAINTENANCE_STAFF_PERMISSIONS } from "./constants.js";

// No sub-tabs and no submenu bridge — like Document Management and Records
// & Compliance, this is a single menu item ("My Profile" in the nav) that
// mounts once and owns its whole section.
export default function ProfileModule() {
  const role = useCurrentRole();
  const preset = PROFILE_PRESETS[role] || PROFILE_PRESETS.hr;
  const isMaintenanceStaff = role === "maintenance_staff";

  const [currentStaff, setCurrentStaff] = useCurrentStaff();
  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwMessage, setPwMessage] = useState("");

  function handleChangePassword(e) {
    e.preventDefault();
    if (!pwForm.next || pwForm.next !== pwForm.confirm) {
      setPwMessage("New password and confirmation do not match.");
      return;
    }
    setPwMessage("Password updated for this session.");
    setPwForm({ current: "", next: "", confirm: "" });
  }

  return (
    <div>
      <div className="page-header">
        <h1>System Administration Identity Profile</h1>
        <p>Operational permissions and system metadata variables.</p>
      </div>
      <div className="card-panel profile-card">
        <div className="avatar-large">{preset.avatar}</div>
        <div className="profile-details">
          <h2>{preset.roleTitle}</h2>
          <p>
            <strong>Security Clearance Group:</strong> {preset.clearance}
          </p>
          <p>
            <strong>Assigned Operations Node:</strong> Central Administrative Facility Complex Office Area
          </p>
          <p>
            <strong>System Session State:</strong> Active Operational Standard Mode
          </p>
        </div>
      </div>

      {isMaintenanceStaff && (
        <>
          <div className="card-panel">
            <h2>Employee Information</h2>
            <div className="core-form">
              <div className="form-group" style={{ maxWidth: 320 }}>
                <label>Acting As</label>
                <select value={currentStaff} onChange={(e) => setCurrentStaff(e.target.value)}>
                  {MAINTENANCE_STAFF_ROSTER.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <p style={{ color: "var(--text-muted)", marginTop: 8 }}>
              This is the identity used for job order assignment, acceptance, transfer, and maintenance history in
              the Facility Reservation &gt; Job Orders workflow.
            </p>
          </div>

          <div className="card-panel">
            <h2>Change Password</h2>
            <form className="core-form" onSubmit={handleChangePassword}>
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  value={pwForm.current}
                  onChange={(e) => setPwForm((f) => ({ ...f, current: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  value={pwForm.next}
                  onChange={(e) => setPwForm((f) => ({ ...f, next: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  value={pwForm.confirm}
                  onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Update Password
              </button>
              {pwMessage && <p style={{ marginTop: 8 }}>{pwMessage}</p>}
            </form>
          </div>

          <div className="card-panel">
            <h2>Permissions</h2>
            <div className="table-container">
              <table className="core-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Permission</th>
                  </tr>
                </thead>
                <tbody>
                  {MAINTENANCE_STAFF_PERMISSIONS.map((p) => (
                    <tr key={p.feature}>
                      <td>{p.feature}</td>
                      <td>{p.allowed ? "✅" : "❌"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
