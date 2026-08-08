import { useMemo, useRef, useState } from "react";
import { useLocalStorageList } from "../useLocalStorageList.js";
import { VISITORS_KEY, VISITOR_REPORT_OPTIONS } from "../constants.js";
import { formatDisplayDate, reportDateMatch, reportTextMatch, todayStr } from "../utils.js";
import { exportTableAsExcel, printTable } from "../tableExport.js";
import ReportToolbar from "../ReportToolbar.jsx";
import ReportTable from "../ReportTable.jsx";

export default function VisitorReportsTab() {
  const [visitors] = useLocalStorageList(VISITORS_KEY);
  const [reportType, setReportType] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const tableRef = useRef(null);

  const { title, rows } = useMemo(() => {
    if (!reportType) return { title: "", rows: [] };

    const today = todayStr();
    const now = new Date();
    let result = [];
    let t = "";

    if (reportType === "daily") {
      result = visitors.filter((v) => v.date === today);
      t = "Daily Visitors — " + formatDisplayDate(today);
    } else if (reportType === "weekly") {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      const weekAgoStr = weekAgo.toISOString().split("T")[0];
      result = visitors.filter((v) => v.date >= weekAgoStr && v.date <= today);
      t = "Weekly Visitors (Last 7 Days)";
    } else if (reportType === "monthly") {
      const month = now.getMonth();
      const year = now.getFullYear();
      result = visitors.filter((v) => {
        const d = new Date(v.date + "T00:00:00");
        return d.getMonth() === month && d.getFullYear() === year;
      });
      t = "Monthly Visitors — " + now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    } else if (reportType === "type") {
      result = [...visitors].sort((a, b) => a.type.localeCompare(b.type));
      t = "Visitors by Type";
    } else if (reportType === "frequent") {
      const counts = {};
      visitors.forEach((v) => {
        if (v.company) counts[v.company] = (counts[v.company] || 0) + 1;
      });
      const frequentCompanies = Object.keys(counts).filter((c) => counts[c] > 1);
      result = visitors.filter((v) => frequentCompanies.includes(v.company));
      t = "Frequently Visiting Clients";
    } else if (reportType === "history") {
      result = visitors;
      t = "Visitor History (Full Log)";
    } else if (reportType === "inside") {
      result = visitors.filter((v) => v.status === "Inside");
      t = "Visitors Currently Inside";
    } else if (reportType === "logs") {
      result = [...visitors].sort((a, b) => (b.date + (b.checkedInAt || "")).localeCompare(a.date + (a.checkedInAt || "")));
      t = "Visitor Logs";
    }

    result = result.filter(
      (v) =>
        reportTextMatch([`${v.firstName} ${v.lastName}`, v.type, v.purpose, v.status, v.company], search) &&
        reportDateMatch(v.date, dateFrom, dateTo)
    );

    return { title: t, rows: result };
  }, [visitors, reportType, search, dateFrom, dateTo]);

  const titleText = !reportType
    ? "Select a report above"
    : `${title} (${rows.length} record${rows.length === 1 ? "" : "s"})`;

  function handleClear() {
    setSearch("");
    setDateFrom("");
    setDateTo("");
  }

  return (
    <div className="card-panel">
      <h2>Visitor Reports</h2>
      <ReportToolbar
        options={VISITOR_REPORT_OPTIONS}
        reportType={reportType}
        onReportTypeChange={setReportType}
        search={search}
        onSearchChange={setSearch}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onClear={handleClear}
        onExportExcel={() => exportTableAsExcel(tableRef.current, "visitor_report")}
        onPrint={() => printTable(tableRef.current, "Visitor Report")}
      />
      <h3 style={{ margin: "16px 0 10px", fontSize: 14 }}>{titleText}</h3>
      <ReportTable
        ref={tableRef}
        headers={["Visitor", "Type", "Purpose", "Check-In", "Check-Out", "Status"]}
        rows={rows}
        emptyColSpan={6}
        renderRow={(v, i) => (
          <tr key={v.id || i}>
            <td>
              {v.firstName} {v.lastName}
            </td>
            <td>{v.type}</td>
            <td>{v.purpose}</td>
            <td>{v.checkedInAt || "—"}</td>
            <td>{v.checkedOutAt || "—"}</td>
            <td>{v.status}</td>
          </tr>
        )}
      />
    </div>
  );
}
