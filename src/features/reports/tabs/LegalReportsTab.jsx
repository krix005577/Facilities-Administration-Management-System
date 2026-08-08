import { useMemo, useRef, useState } from "react";
import { useLocalStorageList } from "../useLocalStorageList.js";
import { CASES_KEY, LEGAL_DOCS_KEY, LEGAL_REPORT_OPTIONS, PERMITS_KEY } from "../constants.js";
import { reportDateMatch, reportTextMatch } from "../utils.js";
import { exportTableAsExcel, printTable } from "../tableExport.js";
import ReportToolbar from "../ReportToolbar.jsx";
import ReportTable from "../ReportTable.jsx";

export default function LegalReportsTab() {
  const [legalDocs] = useLocalStorageList(LEGAL_DOCS_KEY);
  const [permits] = useLocalStorageList(PERMITS_KEY);
  const [cases] = useLocalStorageList(CASES_KEY);
  const [reportType, setReportType] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const tableRef = useRef(null);

  const { title, rows } = useMemo(() => {
    if (!reportType) return { title: "", rows: [] };

    const today = new Date();
    let result = [];
    let t = "";

    if (reportType === "documents") {
      result = legalDocs.map((d) => ({ a: d.name, b: d.category, c: d.status, d: d.issue }));
      t = "Legal Documents";
    } else if (reportType === "permits") {
      result = permits.map((p) => ({ a: p.permit, b: "Permit / License", c: p.status, d: p.expires }));
      t = "Permits & Licenses";
    } else if (reportType === "expiring") {
      result = permits
        .filter((p) => Math.ceil((new Date(p.expires) - today) / (1000 * 60 * 60 * 24)) <= 30)
        .map((p) => ({ a: p.permit, b: "Permit / License", c: p.status, d: p.expires }));
      t = "Expiring Permits (30 Days)";
    } else if (reportType === "cases-open") {
      result = cases
        .filter((c) => c.status === "Open")
        .map((c) => ({ a: c.caseNumber, b: c.client !== "N/A" ? c.client : c.employee, c: c.status, d: c.hearing }));
      t = "Open Legal Cases";
    } else if (reportType === "cases-closed") {
      result = cases
        .filter((c) => c.status === "Closed")
        .map((c) => ({ a: c.caseNumber, b: c.client !== "N/A" ? c.client : c.employee, c: c.status, d: c.hearing }));
      t = "Closed Legal Cases";
    } else if (reportType === "policies") {
      result = legalDocs
        .filter((d) => d.category === "Policies")
        .map((d) => ({ a: d.name, b: d.category, c: d.status, d: d.issue }));
      t = "Policies";
    }

    result = result.filter((r) => reportTextMatch([r.a, r.b, r.c, r.d], search) && reportDateMatch(r.d, dateFrom, dateTo));

    return { title: t, rows: result };
  }, [legalDocs, permits, cases, reportType, search, dateFrom, dateTo]);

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
      <h2>Legal Reports</h2>
      <ReportToolbar
        options={LEGAL_REPORT_OPTIONS}
        reportType={reportType}
        onReportTypeChange={setReportType}
        search={search}
        onSearchChange={setSearch}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onClear={handleClear}
        onExportExcel={() => exportTableAsExcel(tableRef.current, "legal_report")}
        onPrint={() => printTable(tableRef.current, "Legal Report")}
      />
      <h3 style={{ margin: "16px 0 10px", fontSize: 14 }}>{titleText}</h3>
      <ReportTable
        ref={tableRef}
        headers={["Name / Case No.", "Category / Party", "Status", "Date"]}
        rows={rows}
        emptyColSpan={4}
        renderRow={(r, i) => (
          <tr key={i}>
            <td>{r.a}</td>
            <td>{r.b}</td>
            <td>{r.c}</td>
            <td>{r.d}</td>
          </tr>
        )}
      />
    </div>
  );
}
