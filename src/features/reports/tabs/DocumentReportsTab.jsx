import { useMemo, useRef, useState } from "react";
import { useLocalStorageList } from "../useLocalStorageList.js";
import { DOCS_HR_KEY, DOCS_KEY, DOCUMENT_REPORT_OPTIONS } from "../constants.js";
import { reportDateMatch, reportTextMatch } from "../utils.js";
import { exportTableAsExcel, printTable } from "../tableExport.js";
import ReportToolbar from "../ReportToolbar.jsx";
import ReportTable from "../ReportTable.jsx";

export default function DocumentReportsTab() {
  const [docsAdminRaw] = useLocalStorageList(DOCS_KEY);
  const [docsHrRaw] = useLocalStorageList(DOCS_HR_KEY);
  const [reportType, setReportType] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const tableRef = useRef(null);

  const { title, rows } = useMemo(() => {
    if (!reportType) return { title: "", rows: [] };

    const docsAdmin = docsAdminRaw.map((d) => ({ ...d, source: "Document Management" }));
    const docsHr = docsHrRaw.map((d) => ({ ...d, source: "HR Document Section" }));
    const today = new Date();
    let result = [];
    let t = "";

    if (reportType === "all") {
      result = [...docsAdmin, ...docsHr];
      t = "All Documents";
    } else if (reportType === "admin") {
      result = docsAdmin;
      t = "Admin Documents";
    } else if (reportType === "hr") {
      result = docsHr;
      t = "HR Documents";
    } else if (reportType === "recent") {
      result = [...docsAdmin, ...docsHr].filter((d) => Math.ceil((today - new Date(d.date)) / (1000 * 60 * 60 * 24)) <= 30);
      t = "Recently Added Documents (30 Days)";
    } else if (reportType === "bycategory") {
      result = [...docsAdmin, ...docsHr].sort((a, b) => a.category.localeCompare(b.category));
      t = "Documents by Type";
    }

    result = result.filter((d) => reportTextMatch([d.name, d.category, d.source], search) && reportDateMatch(d.date, dateFrom, dateTo));

    return { title: t, rows: result };
  }, [docsAdminRaw, docsHrRaw, reportType, search, dateFrom, dateTo]);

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
      <h2>Document Reports</h2>
      <ReportToolbar
        options={DOCUMENT_REPORT_OPTIONS}
        reportType={reportType}
        onReportTypeChange={setReportType}
        search={search}
        onSearchChange={setSearch}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onClear={handleClear}
        onExportExcel={() => exportTableAsExcel(tableRef.current, "document_report")}
        onPrint={() => printTable(tableRef.current, "Document Report")}
      />
      <h3 style={{ margin: "16px 0 10px", fontSize: 14 }}>{titleText}</h3>
      <ReportTable
        ref={tableRef}
        headers={["Document Name", "Category", "Source", "Date"]}
        rows={rows}
        emptyColSpan={4}
        renderRow={(d, i) => (
          <tr key={d.id || i}>
            <td>{d.name}</td>
            <td>{d.category}</td>
            <td>{d.source}</td>
            <td>{d.date}</td>
          </tr>
        )}
      />
    </div>
  );
}
