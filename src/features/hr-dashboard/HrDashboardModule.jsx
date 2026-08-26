import "./hr-dashboard.css";

export default function HrDashboardModule() {
  return (
    <div className="hr-dashboard">
      {/* Header Section */}
      <div className="hr-header">
        <div>
          <h1 className="hr-title">HR dashboard</h1>
          <p className="hr-subtitle">People metrics for August 2026 · 261 employees</p>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="hr-stat-cards-grid">
        {/* Total Headcount Card */}
        <div className="hr-stat-card">
          <div className="hr-stat-card-header">
            <span className="hr-stat-label">TOTAL HEADCOUNT</span>
            <div className="hr-stat-icon hr-stat-icon-blue"></div>
          </div>
          <div className="hr-stat-value"></div>
          <div className="hr-stat-change"></div>
        </div>

        {/* New Hires MTD Card */}
        <div className="hr-stat-card">
          <div className="hr-stat-card-header">
            <span className="hr-stat-label">NEW HIRES MTD</span>
            <div className="hr-stat-icon hr-stat-icon-green"></div>
          </div>
          <div className="hr-stat-value"></div>
          <div className="hr-stat-change"></div>
        </div>

        {/* Attrition Rate Card */}
        <div className="hr-stat-card">
          <div className="hr-stat-card-header">
            <span className="hr-stat-label">ATTRITION RATE</span>
            <div className="hr-stat-icon hr-stat-icon-teal"></div>
          </div>
          <div className="hr-stat-value"></div>
          <div className="hr-stat-change"></div>
        </div>

        {/* Avg. Time to Hire Card */}
        <div className="hr-stat-card">
          <div className="hr-stat-card-header">
            <span className="hr-stat-label">AVG. TIME TO HIRE</span>
            <div className="hr-stat-icon hr-stat-icon-orange"></div>
          </div>
          <div className="hr-stat-value"></div>
          <div className="hr-stat-change"></div>
          <div className="hr-stat-note"></div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="hr-charts-grid">
        {/* Headcount Growth Chart */}
        <div className="hr-chart-card">
          <div className="hr-chart-header">
            <div>
              <h2 className="hr-chart-title">Headcount growth</h2>
              <p className="hr-chart-subtitle">Last 6 months</p>
            </div>
          </div>
          <div className="hr-chart-container">
            {/* Chart placeholder - backend will populate */}
          </div>
        </div>

        {/* Hires vs Exits Chart */}
        <div className="hr-chart-card">
          <div className="hr-chart-header">
            <div>
              <h2 className="hr-chart-title">Hires vs exits</h2>
              <p className="hr-chart-subtitle">Monthly movement</p>
            </div>
          </div>
          <div className="hr-chart-container">
            {/* Chart placeholder - backend will populate */}
          </div>
        </div>
      </div>

      {/* Department Staffing & Pending Actions Grid */}
      <div className="hr-bottom-grid">
        {/* Department Staffing Card */}
        <div className="hr-department-card">
          <h2 className="hr-section-title">Department staffing</h2>
          
          <div className="hr-department-list">
            {/* Department Item 1 */}
            <div className="hr-department-item">
              <div className="hr-dept-header">
                <span className="hr-dept-name"></span>
                <span className="hr-dept-count"></span>
              </div>
              <div className="hr-staffing-bar-container">
                <div className="hr-staffing-bar-filled"></div>
                <div className="hr-staffing-bar-empty"></div>
              </div>
              <div className="hr-dept-info"></div>
            </div>

            {/* Department Item 2 */}
            <div className="hr-department-item">
              <div className="hr-dept-header">
                <span className="hr-dept-name"></span>
                <span className="hr-dept-count"></span>
              </div>
              <div className="hr-staffing-bar-container">
                <div className="hr-staffing-bar-filled"></div>
                <div className="hr-staffing-bar-empty"></div>
              </div>
              <div className="hr-dept-info"></div>
            </div>

            {/* Department Item 3 */}
            <div className="hr-department-item">
              <div className="hr-dept-header">
                <span className="hr-dept-name"></span>
                <span className="hr-dept-count"></span>
              </div>
              <div className="hr-staffing-bar-container">
                <div className="hr-staffing-bar-filled"></div>
                <div className="hr-staffing-bar-empty"></div>
              </div>
              <div className="hr-dept-info"></div>
            </div>

            {/* Department Item 4 */}
            <div className="hr-department-item">
              <div className="hr-dept-header">
                <span className="hr-dept-name"></span>
                <span className="hr-dept-count"></span>
              </div>
              <div className="hr-staffing-bar-container">
                <div className="hr-staffing-bar-filled"></div>
                <div className="hr-staffing-bar-empty"></div>
              </div>
              <div className="hr-dept-info"></div>
            </div>

            {/* Department Item 5 */}
            <div className="hr-department-item">
              <div className="hr-dept-header">
                <span className="hr-dept-name"></span>
                <span className="hr-dept-count"></span>
              </div>
              <div className="hr-staffing-bar-container">
                <div className="hr-staffing-bar-filled"></div>
                <div className="hr-staffing-bar-empty"></div>
              </div>
              <div className="hr-dept-info"></div>
            </div>
          </div>
        </div>

        {/* Pending People Actions Card */}
        <div className="hr-pending-card">
          <div className="hr-pending-header">
            <div>
              <h2 className="hr-section-title">Pending people actions</h2>
              <p className="hr-pending-subtitle">Leave filings awaiting decision</p>
            </div>
            <div className="hr-pending-count"></div>
          </div>

          <table className="hr-pending-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Type</th>
                <th>Days</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {/* Table rows will be populated by backend */}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
