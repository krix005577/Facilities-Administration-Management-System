import { forwardRef } from "react";

// forwardRef so each tab can export/print the exact table DOM node
// (window.XLSX.utils.table_to_book and printTable() both need the real
// <table> element, same as the legacy getElementById(tableId) calls did).
const ReportTable = forwardRef(function ReportTable({ headers, rows, renderRow, emptyColSpan }, ref) {
  return (
    <div className="table-container">
      <table className="core-table" ref={ref}>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={emptyColSpan} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                No records found.
              </td>
            </tr>
          ) : (
            rows.map(renderRow)
          )}
        </tbody>
      </table>
    </div>
  );
});

export default ReportTable;
