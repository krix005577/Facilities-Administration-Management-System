import { useState } from "react";
import "./user-management.css";

export default function UserManagementModule() {
  const [activeTab, setActiveTab] = useState("admin-accounts");

  return (
    <div className="user-management">
      {/* Header Section */}
      <div className="user-management-header">
        <h1 className="user-management-title">User Management</h1>
        <p className="user-management-subtitle">
          Manage admin, HR, and maintenance staff accounts, permissions, and activity logs.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="user-management-tabs">
        <button
          className={`tab-button ${activeTab === "admin-accounts" ? "active" : ""}`}
          onClick={() => setActiveTab("admin-accounts")}
        >
          Admin Accounts
        </button>
        <button
          className={`tab-button ${activeTab === "hr-staff" ? "active" : ""}`}
          onClick={() => setActiveTab("hr-staff")}
        >
          HR Staff
        </button>
        <button
          className={`tab-button ${activeTab === "maintenance-staff" ? "active" : ""}`}
          onClick={() => setActiveTab("maintenance-staff")}
        >
          Maintenance Staff
        </button>
        <button
          className={`tab-button ${activeTab === "activity-logs" ? "active" : ""}`}
          onClick={() => setActiveTab("activity-logs")}
        >
          Activity Logs
        </button>
      </div>

      {/* Tab Divider */}
      <div className="tab-divider"></div>

      {/* Tab Content */}
      <div className="tab-content">
        {/* Admin Accounts Tab */}
        {activeTab === "admin-accounts" && (
          <div className="tab-panel">
            {/* Users & Roles Section */}
            <div className="section-label">
              <span className="label-text">USERS & ROLES</span>
            </div>

            {/* Admin Accounts Section */}
            <div className="content-section">
              <h2 className="section-title">Admin Accounts</h2>
              <p className="section-description">
                Assign or remove admin access for existing signed-up users.
              </p>

              {/* Assign Admin Role */}
              <div className="assign-role-section">
                <h3 className="assign-role-title">Assign admin role</h3>
                <p className="assign-role-note">
                  Only users without admin access appear here. Invites should be handled separately.
                </p>

                <div className="assign-role-form">
                  <select className="assign-select" defaultValue="">
                    <option value="" disabled>
                      Select user to assign...
                    </option>
                  </select>
                  <button className="assign-button">Assign admin</button>
                </div>
              </div>

              {/* Current Admins */}
              <div className="current-admins-section">
                <h3 className="current-admins-title">Current admins</h3>
                <div className="admin-cards-grid">
                  {/* Admin Card Template - Backend will populate */}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* HR Staff Tab */}
        {activeTab === "hr-staff" && (
          <div className="tab-panel">
            <div className="section-label">
              <span className="label-text">USERS & ROLES</span>
            </div>

            <div className="content-section">
              <h2 className="section-title">HR Staff Accounts</h2>
              <p className="section-description">
                Manage HR staff members and their access permissions.
              </p>

              {/* Assign HR Role */}
              <div className="assign-role-section">
                <h3 className="assign-role-title">Assign HR role</h3>
                <p className="assign-role-note">
                  Only users without HR access appear here. Invites should be handled separately.
                </p>

                <div className="assign-role-form">
                  <select className="assign-select" defaultValue="">
                    <option value="" disabled>
                      Select user to assign...
                    </option>
                  </select>
                  <button className="assign-button">Assign HR</button>
                </div>
              </div>

              {/* Current HR Staff */}
              <div className="current-admins-section">
                <h3 className="current-admins-title">Current HR staff</h3>
                <div className="admin-cards-grid">
                  {/* HR Staff Card Template - Backend will populate */}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Maintenance Staff Tab */}
        {activeTab === "maintenance-staff" && (
          <div className="tab-panel">
            <div className="section-label">
              <span className="label-text">USERS & ROLES</span>
            </div>

            <div className="content-section">
              <h2 className="section-title">Maintenance Staff Accounts</h2>
              <p className="section-description">
                Manage maintenance staff members and their access permissions.
              </p>

              {/* Assign Maintenance Role */}
              <div className="assign-role-section">
                <h3 className="assign-role-title">Assign maintenance role</h3>
                <p className="assign-role-note">
                  Only users without maintenance access appear here. Invites should be handled
                  separately.
                </p>

                <div className="assign-role-form">
                  <select className="assign-select" defaultValue="">
                    <option value="" disabled>
                      Select user to assign...
                    </option>
                  </select>
                  <button className="assign-button">Assign maintenance</button>
                </div>
              </div>

              {/* Current Maintenance Staff */}
              <div className="current-admins-section">
                <h3 className="current-admins-title">Current maintenance staff</h3>
                <div className="admin-cards-grid">
                  {/* Maintenance Staff Card Template - Backend will populate */}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Activity Logs Tab */}
        {activeTab === "activity-logs" && (
          <div className="tab-panel">
            <div className="section-label">
              <span className="label-text">AUDIT LOGS</span>
            </div>

            <div className="content-section">
              <h2 className="section-title">Activity Logs</h2>
              <p className="section-description">
                View all user activities, permissions changes, and account management actions.
              </p>

              {/* Activity Filters */}
              <div className="activity-filters">
                <input
                  type="text"
                  className="filter-input"
                  placeholder="Search by user or action..."
                />
                <select className="filter-select">
                  <option value="">All Actions</option>
                  <option value="login">Login</option>
                  <option value="logout">Logout</option>
                  <option value="role-change">Role Change</option>
                  <option value="permission-update">Permission Update</option>
                  <option value="data-access">Data Access</option>
                </select>
              </div>

              {/* Activity Logs Table */}
              <div className="activity-logs-table-container">
                <table className="activity-logs-table">
                  <thead>
                    <tr>
                      <th>Date & Time</th>
                      <th>User</th>
                      <th>Action</th>
                      <th>Details</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Activity log rows will be populated by backend */}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
