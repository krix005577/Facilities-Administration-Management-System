import { useState } from "react";
import { formatDisplayDate } from "../utils.js";

export default function MaintenanceAnalyticsTab({ maintenance, isAdmin, isHR }) {
  const canView = isAdmin || isHR;
  const [activeTab, setActiveTab] = useState("recent");

  if (!canView) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <p style={{ color: "var(--text-muted)" }}>You don't have permission to view maintenance analytics.</p>
      </div>
    );
  }

  // Get safe data from maintenance array
  const maintenanceList = Array.isArray(maintenance) ? maintenance : [];

  // Calculate metrics
  const totalRecords = maintenanceList.length;
  const pending = maintenanceList.filter(m => ["Under Review", "Scheduled"].includes(m.status)).length;
  const inProgress = maintenanceList.filter(m => m.status === "In Progress").length;
  const completed = maintenanceList.filter(m => m.status === "Completed").length;
  const overdue = maintenanceList.filter(m => {
    if (m.status === "Completed") return false;
    if (!m.scheduledDate) return false;
    return m.scheduledDate < new Date().toISOString().split('T')[0];
  }).length;

  // Group by status for chart
  const statusCount = {
    "Scheduled": maintenanceList.filter(m => m.status === "Scheduled").length,
    "Under Review": maintenanceList.filter(m => m.status === "Under Review").length,
    "In Progress": maintenanceList.filter(m => m.status === "In Progress").length,
    "Completed": maintenanceList.filter(m => m.status === "Completed").length,
  };

  // Group by priority
  const priorityCount = {
    "High": maintenanceList.filter(m => m.priority === "High").length,
    "Medium": maintenanceList.filter(m => m.priority === "Medium").length,
    "Low": maintenanceList.filter(m => m.priority === "Low").length,
  };

  // Group by type
  const typeCount = {
    "Preventive": maintenanceList.filter(m => m.maintenanceType === "Preventive").length,
    "Corrective": maintenanceList.filter(m => m.maintenanceType === "Corrective").length,
    "Emergency": maintenanceList.filter(m => m.maintenanceType === "Emergency").length,
  };

  // Facility availability (mock structure for now - backend will provide actual data)
  const facilityStatus = {
    available: 0,
    underMaintenance: maintenanceList.filter(m => m.status === "In Progress").length,
    reserved: 0,
  };
  const totalFacilities = 48; // Mock value - backend will provide

  // Utility function for status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case "Completed": return "#10b981";
      case "In Progress": return "#f59e0b";
      case "Scheduled": return "#3b82f6";
      case "Under Review": return "#8b5cf6";
      default: return "#6b7280";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High": return "#dc2626";
      case "Medium": return "#f59e0b";
      case "Low": return "#10b981";
      default: return "#6b7280";
    }
  };

  const MetricCard = ({ value, label, change, trend, bgColor = "transparent" }) => (
    <div style={{
      flex: "1 1 200px",
      minWidth: "150px",
      padding: "20px",
      backgroundColor: "var(--bg-light)",
      borderRadius: "8px",
      borderLeft: `4px solid ${bgColor}`,
      display: "flex",
      alignItems: "flex-start",
    }}>
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: "28px",
          fontWeight: "700",
          color: "var(--text-primary)",
          marginBottom: "4px",
        }}>
          {value}
        </div>
        <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>
          {label}
        </div>
        {change && (
          <div style={{
            fontSize: "11px",
            color: trend === "up" ? "#10b981" : "#dc2626",
            fontWeight: "600",
          }}>
            {trend === "up" ? "↑" : "↓"} {change}
          </div>
        )}
      </div>
    </div>
  );

  const LegendItem = ({ color, label, value }) => (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "8px",
      fontSize: "13px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div style={{
          width: "10px",
          height: "10px",
          borderRadius: "2px",
          backgroundColor: color,
        }}></div>
        <span style={{ color: "var(--text-muted)" }}>{label}</span>
      </div>
      <span style={{ fontWeight: "600", color: "var(--text-primary)" }}>{value}</span>
    </div>
  );

  const StackedBar = ({ items, total }) => {
    const totalValue = items.reduce((sum, item) => sum + item.value, 0) || 1;
    return (
      <div style={{
        display: "flex",
        height: "32px",
        borderRadius: "4px",
        overflow: "hidden",
        marginBottom: "16px",
        backgroundColor: "var(--bg-light)",
        border: "1px solid var(--border-color)",
      }}>
        {items.map((item, idx) => (
          <div
            key={idx}
            style={{
              flex: item.value,
              backgroundColor: item.color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minWidth: "40px",
              fontSize: "11px",
              fontWeight: "600",
              color: "#fff",
            }}
          >
            {totalValue > 0 && Math.round((item.value / totalValue) * 100) > 10 ? Math.round((item.value / totalValue) * 100) + "%" : ""}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ margin: "0 0 4px 0", fontSize: "24px", fontWeight: "700", color: "var(--text-primary)" }}>
          Maintenance Analytics
        </h1>
        <p style={{ margin: 0, fontSize: "13px", color: "var(--text-muted)" }}>
          Facility-wide maintenance activity and insights
        </p>
      </div>

      {/* Overview Section */}
      <div style={{ marginBottom: "32px" }}>
        <h2 style={{ margin: "0 0 16px 0", fontSize: "16px", fontWeight: "600", color: "var(--text-primary)" }}>
          Overview
        </h2>
        <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "var(--text-muted)" }}>
          Facility-wide maintenance activity across all sites
        </p>

        {/* Metric Cards */}
        <div style={{
          display: "flex",
          gap: "12px",
          overflowX: "auto",
          paddingBottom: "8px",
          marginBottom: "24px",
        }}>
          <MetricCard
            value={totalRecords}
            label="Total Records"
            bgColor="#3b82f6"
          />
          <MetricCard
            value={pending}
            label="Pending Requests"
            bgColor="#f59e0b"
            change="+3"
            trend="up"
          />
          <MetricCard
            value={inProgress}
            label="In Progress"
            bgColor="#06b6d4"
            change="+3"
            trend="up"
          />
          <MetricCard
            value={completed}
            label="Completed"
            bgColor="#10b981"
            change="+12"
            trend="up"
          />
          <MetricCard
            value={overdue}
            label="Overdue Maintenance"
            bgColor="#dc2626"
            change="Needs action"
            trend="down"
          />
        </div>

        {/* Charts Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "20px",
        }}>
          {/* Work Order Status */}
          <div style={{
            padding: "20px",
            backgroundColor: "var(--bg-light)",
            borderRadius: "8px",
            border: "1px solid var(--border-color)",
          }}>
            <div style={{ marginBottom: "16px" }}>
              <h3 style={{ margin: "0 0 2px 0", fontSize: "14px", fontWeight: "600" }}>Maintenance Status</h3>
              <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>By status type</p>
            </div>
            <div>
              {Object.entries(statusCount).map(([status, count]) => (
                <LegendItem key={status} color={getStatusColor(status)} label={status} value={count} />
              ))}
            </div>
          </div>

          {/* Maintenance Category */}
          <div style={{
            padding: "20px",
            backgroundColor: "var(--bg-light)",
            borderRadius: "8px",
            border: "1px solid var(--border-color)",
          }}>
            <div style={{ marginBottom: "16px" }}>
              <h3 style={{ margin: "0 0 2px 0", fontSize: "14px", fontWeight: "600" }}>Maintenance Category</h3>
              <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>By issue type</p>
            </div>
            <div>
              {Object.entries(typeCount).map(([type, count]) => (
                <LegendItem key={type} color="#8b5cf6" label={type} value={count} />
              ))}
            </div>
          </div>

          {/* Facility Availability */}
          <div style={{
            padding: "20px",
            backgroundColor: "var(--bg-light)",
            borderRadius: "8px",
            border: "1px solid var(--border-color)",
          }}>
            <div style={{ marginBottom: "16px" }}>
              <h3 style={{ margin: "0 0 2px 0", fontSize: "14px", fontWeight: "600" }}>Facility Status</h3>
              <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>Across managed facilities</p>
            </div>
            <div style={{ marginBottom: "16px" }}>
              <div style={{
                fontSize: "24px",
                fontWeight: "700",
                color: "var(--text-primary)",
                marginBottom: "4px",
              }}>
                {totalFacilities}
              </div>
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>total facilities</span>
            </div>
            <StackedBar items={[
              { value: 32, color: "#10b981", label: "Available" },
              { value: 8, color: "#f59e0b", label: "Under Maintenance" },
              { value: 8, color: "#3b82f6", label: "Reserved" },
            ]} total={totalFacilities} />
            <div style={{ fontSize: "12px" }}>
              <LegendItem color="#10b981" label="Available" value="32 (67%)" />
              <LegendItem color="#f59e0b" label="Under Maintenance" value="8 (17%)" />
              <LegendItem color="#3b82f6" label="Reserved" value="8 (17%)" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div style={{
        padding: "20px",
        backgroundColor: "var(--bg-light)",
        borderRadius: "8px",
        border: "1px solid var(--border-color)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div style={{ display: "flex", gap: "12px", borderBottom: "1px solid var(--border-color)" }}>
            {[
              { id: "recent", label: "Recent" },
              { id: "assigned", label: "Assigned to me" },
              { id: "overdue", label: "Overdue" },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: "12px 16px",
                  background: "none",
                  border: "none",
                  borderBottom: activeTab === tab.id ? "2px solid var(--primary-color)" : "2px solid transparent",
                  color: activeTab === tab.id ? "var(--primary-color)" : "var(--text-muted)",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: activeTab === tab.id ? "600" : "400",
                  transition: "all 0.2s",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <a href="#" style={{
            fontSize: "13px",
            color: "var(--primary-color)",
            textDecoration: "none",
            fontWeight: "600",
          }}>
            View all maintenance →
          </a>
        </div>

        {/* Data Table */}
        <div className="table-container">
          <table className="core-table" style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th style={{ width: "100px" }}>RECORD ID</th>
                <th style={{ width: "150px" }}>FACILITY</th>
                <th style={{ width: "130px" }}>ISSUE</th>
                <th style={{ width: "100px" }}>PRIORITY</th>
                <th style={{ width: "130px" }}>ASSIGNED TO</th>
                <th style={{ width: "100px" }}>STATUS</th>
                <th style={{ width: "100px" }}>CREATED</th>
                <th style={{ width: "70px" }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {maintenanceList.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
                    No maintenance records available. Data will be populated by backend.
                  </td>
                </tr>
              ) : (
                maintenanceList.slice(0, 5).map((record, idx) => (
                  <tr key={idx}>
                    <td>
                      <span style={{ fontWeight: "600", color: "var(--primary-color)" }}>
                        {record.id || `REC-${idx + 1}`}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: "600", fontSize: "13px" }}>{record.facility || "—"}</div>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{record.location || "—"}</div>
                    </td>
                    <td style={{ fontSize: "13px" }}>{record.cause || "—"}</td>
                    <td>
                      <span style={{
                        display: "inline-block",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        backgroundColor: getPriorityColor(record.priority),
                        color: "#fff",
                        fontSize: "11px",
                        fontWeight: "600",
                      }}>
                        {record.priority || "Normal"}
                      </span>
                    </td>
                    <td style={{ fontSize: "13px" }}>
                      <div style={{ fontWeight: "500" }}>{record.assignedTo ? record.assignedTo.substring(0, 2).toUpperCase() : "—"}</div>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{record.assignedTo || "—"}</div>
                    </td>
                    <td>
                      <span style={{
                        display: "inline-block",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        backgroundColor: getStatusColor(record.status),
                        color: "#fff",
                        fontSize: "11px",
                        fontWeight: "600",
                      }}>
                        {record.status || "Pending"}
                      </span>
                    </td>
                    <td style={{ fontSize: "13px" }}>
                      {record.date ? formatDisplayDate(record.date) : "—"}
                    </td>
                    <td>
                      <a href="#" style={{
                        color: "var(--primary-color)",
                        textDecoration: "none",
                        fontWeight: "600",
                        fontSize: "12px",
                      }}>
                        View
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
