// All 5 Reports tabs (Visitor, Contract, Legal, Document, Facility) share
// this exact toolbar layout in the legacy markup — report-type select,
// search box, date-from/to, Clear Filters, then Export Excel / Export PDF
// on their own row. Pulled into one component instead of repeating the
// markup 5 times.
export default function ReportToolbar({
  options,
  reportType,
  onReportTypeChange,
  search,
  onSearchChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  onClear,
  onExportExcel,
  onPrint,
}) {
  return (
    <>
      <div className="toolbar-row">
        <select
          className="category-select"
          value={reportType}
          onChange={(e) => onReportTypeChange(e.target.value)}
        >
          <option value="">Select Report Type</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="search-box" style={{ width: 220 }}>
          <input
            type="text"
            placeholder="Search records..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <input
          type="date"
          className="category-select"
          value={dateFrom}
          onChange={(e) => onDateFromChange(e.target.value)}
          title="From date"
        />
        <span style={{ color: "var(--text-muted)", fontSize: 12 }}>to</span>
        <input
          type="date"
          className="category-select"
          value={dateTo}
          onChange={(e) => onDateToChange(e.target.value)}
          title="To date"
        />
        <button className="btn btn-secondary btn-sm" type="button" onClick={onClear}>
          Clear Filters
        </button>
      </div>
      <div className="toolbar-row">
        <button className="btn btn-primary btn-sm" type="button" onClick={onExportExcel}>
          Export Excel
        </button>
        <button className="btn btn-primary btn-sm" type="button" onClick={onPrint}>
          Export PDF / Print
        </button>
      </div>
    </>
  );
}
