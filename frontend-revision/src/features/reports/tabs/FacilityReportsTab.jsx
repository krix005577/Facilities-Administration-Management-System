import { useMemo, useRef, useState } from "react";
import { useEmbeddedDataList } from "../useEmbeddedDataList.js";
import { FACILITIES, FACILITY_REPORT_OPTIONS, MAINTENANCE_KEY, RESERVATIONS_KEY } from "../constants.js";
import { formatDisplayDate, reportDateMatch, reportTextMatch, todayStr } from "../utils.js";
import { exportTableAsExcel, printTable } from "../tableExport.js";
import ReportToolbar from "../ReportToolbar.jsx";
import ReportTable from "../ReportTable.jsx";

export default function FacilityReportsTab() {
  const [reservations] = useEmbeddedDataList(RESERVATIONS_KEY);
  const [maintenance] = useEmbeddedDataList(MAINTENANCE_KEY);
  const [reportType, setReportType] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const tableRef = useRef(null);

  const { title, rows } = useMemo(() => {
    if (!reportType) return { title: "", rows: [] };

    const today = todayStr();
    let result = [];
    let t = "";

    if (reportType === "today") {
      result = reservations
        .filter((r) => r.date === today)
        .map((r) => ({ a: r.facility, b: r.applicant, c: `${r.date} @ ${r.time}`, d: r.status, date: r.date }));
      t = "Today's Reservations";
    } else if (reportType === "upcoming") {
      result = reservations
        .filter((r) => r.date > today)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((r) => ({ a: r.facility, b: r.applicant, c: `${r.date} @ ${r.time}`, d: r.status, date: r.date }));
      t = "Upcoming Reservations";
    } else if (reportType === "pending") {
      result = reservations
        .filter((r) => r.status === "Pending")
        .map((r) => ({ a: r.facility, b: r.applicant, c: `${r.date} @ ${r.time}`, d: r.status, date: r.date }));
      t = "Pending Requests";
    } else if (reportType === "maintenance") {
      result = maintenance.map((m) => ({ a: m.facility, b: "—", c: formatDisplayDate(m.date), d: m.status, date: m.date }));
      t = "Maintenance Schedule";
    } else if (reportType === "utilization") {
      const counts = {};
      reservations.forEach((r) => {
        counts[r.facility] = (counts[r.facility] || 0) + 1;
      });
      result = FACILITIES.map((f) => ({
        a: f,
        b: `${counts[f] || 0} reservation${(counts[f] || 0) === 1 ? "" : "s"}`,
        c: "—",
        d: "—",
        date: "",
      }));
      t = "Facility Utilization";
    } else if (reportType === "history") {
      result = [...reservations]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((r) => ({ a: r.facility, b: r.applicant, c: `${r.date} @ ${r.time}`, d: r.status, date: r.date }));
      t = "Full Reservation History";
    }

    result = result.filter((r) => reportTextMatch([r.a, r.b, r.c, r.d], search) && reportDateMatch(r.date, dateFrom, dateTo));

    return { title: t, rows: result };
  }, [reservations, maintenance, reportType, search, dateFrom, dateTo]);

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
      <h2>Facility Reports</h2>
      <ReportToolbar
        options={FACILITY_REPORT_OPTIONS}
        reportType={reportType}
        onReportTypeChange={setReportType}
        search={search}
        onSearchChange={setSearch}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onClear={handleClear}
        onExportExcel={() => exportTableAsExcel(tableRef.current, "facility_report")}
        onPrint={() => printTable(tableRef.current, "Facility Report")}
      />
      <h3 style={{ margin: "16px 0 10px", fontSize: 14 }}>{titleText}</h3>
      <ReportTable
        ref={tableRef}
        headers={["Facility", "Requested By", "Date / Time", "Status"]}
        rows={rows}
        emptyColSpan={4}
        renderRow={(r, i) => (
          <tr key={i}>
            <td>
              <strong>{r.a}</strong>
            </td>
            <td>{r.b}</td>
            <td>{r.c}</td>
            <td>{r.d}</td>
          </tr>
        )}
      />
    </div>
  );
}
