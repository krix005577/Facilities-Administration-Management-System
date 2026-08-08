import { useMemo, useRef, useState } from "react";
import { useLocalStorageList } from "../useLocalStorageList.js";
import { CONTRACTS_KEY, CONTRACT_REPORT_OPTIONS } from "../constants.js";
import { formatDisplayDate, reportDateMatch, reportTextMatch } from "../utils.js";
import { exportTableAsExcel, printTable } from "../tableExport.js";
import ReportToolbar from "../ReportToolbar.jsx";
import ReportTable from "../ReportTable.jsx";

export default function ContractReportsTab() {
  const [contracts] = useLocalStorageList(CONTRACTS_KEY);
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

    if (reportType === "active") {
      result = contracts.filter((c) => c.status === "Active");
      t = "Active Contracts";
    } else if (reportType === "expired") {
      result = contracts.filter((c) => c.status === "Expired");
      t = "Expired Contracts";
    } else if (reportType === "nearexpiry") {
      result = contracts.filter((c) => {
        const days = Math.ceil((new Date(c.end) - today) / (1000 * 60 * 60 * 24));
        return days <= 30 && days >= 0 && c.status !== "Expired" && c.status !== "Terminated";
      });
      t = "Contracts Near Expiration (30 Days)";
    } else if (reportType === "client") {
      result = contracts.filter((c) => c.type === "Client");
      t = "Client Contracts";
    } else if (reportType === "employee") {
      result = contracts.filter((c) => c.type === "Employee");
      t = "Employee Contracts";
    } else if (reportType === "supplier") {
      result = contracts.filter((c) => c.type === "Supplier");
      t = "Supplier Contracts";
    } else if (reportType === "renewal") {
      result = contracts.filter((c) => c.renewalOption === "Auto Renewal");
      t = "Renewal Report (Auto Renewal Contracts)";
    }

    result = result.filter(
      (c) => reportTextMatch([c.number, c.name, c.type, c.party, c.status], search) && reportDateMatch(c.end, dateFrom, dateTo)
    );

    return { title: t, rows: result };
  }, [contracts, reportType, search, dateFrom, dateTo]);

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
      <h2>Contract Reports</h2>
      <ReportToolbar
        options={CONTRACT_REPORT_OPTIONS}
        reportType={reportType}
        onReportTypeChange={setReportType}
        search={search}
        onSearchChange={setSearch}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onClear={handleClear}
        onExportExcel={() => exportTableAsExcel(tableRef.current, "contract_report")}
        onPrint={() => printTable(tableRef.current, "Contract Report")}
      />
      <h3 style={{ margin: "16px 0 10px", fontSize: 14 }}>{titleText}</h3>
      <ReportTable
        ref={tableRef}
        headers={["Contract No.", "Contract Name", "Type", "Client/Employee", "Status", "Expiration"]}
        rows={rows}
        emptyColSpan={6}
        renderRow={(c, i) => (
          <tr key={c.id || i}>
            <td>{c.number}</td>
            <td>{c.name}</td>
            <td>{c.type}</td>
            <td>{c.party}</td>
            <td>{c.status}</td>
            <td>{formatDisplayDate(c.end)}</td>
          </tr>
        )}
      />
    </div>
  );
}
