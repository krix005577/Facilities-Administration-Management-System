import "./finance-dashboard.css";

export default function FinanceModule() {
  return (
    <div className="finance-dashboard">
      {/* Header Section */}
      <div className="finance-header">
        <h1 className="finance-title">Cash & revenue</h1>
        <p className="finance-subtitle">Treasury view for August 2026 · all figures in PHP</p>
      </div>

      {/* Stat Cards Grid */}
      <div className="stat-cards-grid">
        {/* Cash in Bank Card */}
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">CASH IN BANK</span>
            <div className="stat-icon stat-icon-teal"></div>
          </div>
          <div className="stat-value"></div>
          <div className="stat-change"></div>
        </div>

        {/* Inflow MTD Card */}
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">INFLOW MTD</span>
            <div className="stat-icon stat-icon-green"></div>
          </div>
          <div className="stat-value"></div>
          <div className="stat-change"></div>
        </div>

        {/* Outflow MTD Card */}
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">OUTFLOW MTD</span>
            <div className="stat-icon stat-icon-orange"></div>
          </div>
          <div className="stat-value"></div>
          <div className="stat-change"></div>
        </div>

        {/* Reserves Card */}
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">RESERVES</span>
            <div className="stat-icon stat-icon-blue"></div>
          </div>
          <div className="stat-value"></div>
          <div className="stat-change"></div>
          <div className="stat-target"></div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Weekly Cash Movement Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h2 className="chart-title">Weekly cash movement</h2>
              <p className="chart-subtitle">Inflow vs outflow, this month</p>
            </div>
          </div>
          <div className="chart-container">
            {/* Chart placeholder - backend will populate */}
          </div>
        </div>

        {/* Revenue Growth Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h2 className="chart-title">Revenue growth</h2>
              <p className="chart-subtitle">Monthly recognised revenue</p>
            </div>
          </div>
          <div className="chart-container">
            {/* Chart placeholder - backend will populate */}
          </div>
        </div>
      </div>

      {/* Invoice Ledger Table */}
      <div className="invoice-ledger-card">
        <div className="invoice-ledger-header">
          <div>
            <h2 className="invoice-title">Invoice ledger</h2>
            <p className="invoice-subtitle">All open and settled invoices</p>
          </div>
          <div className="invoice-record-count"></div>
        </div>

        <table className="invoice-table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Client</th>
              <th>Amount</th>
              <th>Due date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {/* Table rows will be populated by backend */}
          </tbody>
        </table>
      </div>
    </div>
  );
}
