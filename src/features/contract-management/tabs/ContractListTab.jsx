import { useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import { CONTRACT_TYPES, CONTRACT_STATUSES } from "../constants.js";
import { formatDisplayDate } from "../utils.js";

function getContractValue(contract) {
  const value = contract?.value ?? contract?.amount ?? contract?.annualValue;
  if (typeof value === "number" && Number.isFinite(value)) {
    return `₱${value.toLocaleString("en-PH", { maximumFractionDigits: 2 })}`;
  }
  if (typeof value === "string" && value.trim()) return value;
  return "—";
}

export default function ContractListTab({
  contracts,
  onView,
  viewMode = "active",
  onViewModeChange,
  selectedId,
}) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();

    return contracts
      .filter((contract) => (contract.archived || false) === (viewMode === "archived"))
      .filter((contract) => {
        if (!s) return true;
        return `${contract.number || ""} ${contract.name || ""} ${contract.party || ""}`
          .toLowerCase()
          .includes(s);
      })
      .filter((contract) => !typeFilter || contract.type === typeFilter)
      .filter((contract) => !statusFilter || contract.status === statusFilter);
  }, [contracts, search, typeFilter, statusFilter, viewMode]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  return (
    <section className="card-panel contract-register-panel">
      <div className="contract-panel-heading contract-register-heading">
        <div>
          <h2>Contract Register</h2>
          <span>
            {contracts.filter((contract) => !contract.archived).length} active · {contracts.length} total
          </span>
        </div>

        <div className="contract-register-tools">
          <div className="search-box">
            <input
              type="text"
              aria-label="Search contracts"
              placeholder="Search contract..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            className="category-select"
            value={typeFilter}
            aria-label="Filter by contract type"
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Types</option>
            {CONTRACT_TYPES.map((type) => <option key={type}>{type}</option>)}
          </select>
          <select
            className="category-select"
            value={statusFilter}
            aria-label="Filter by contract status"
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {CONTRACT_STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>
      </div>

      <div className="table-container contract-register-table-wrap">
        <table className="core-table contract-register-table">
          <thead>
            <tr>
              <th>Contract</th>
              <th>Type</th>
              <th>Counterparty</th>
              <th>End Date</th>
              <th>Value</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="contract-empty-row">
                    <strong>No contract records</strong>
                    <span>Contract data will appear here when records are provided.</span>
                  </div>
                </td>
              </tr>
            ) : (
              visible.map((contract) => (
                <tr
                  key={contract.id}
                  className={selectedId === contract.id ? "is-selected" : ""}
                  onClick={() => onView(contract.id)}
                >
                  <td>
                    <div className="contract-name-cell">
                      <span>{contract.number || "—"}</span>
                      <strong>{contract.name || "—"}</strong>
                    </div>
                  </td>
                  <td>{contract.type || "—"}</td>
                  <td>{contract.party || "—"}</td>
                  <td>{formatDisplayDate(contract.end)}</td>
                  <td>{getContractValue(contract)}</td>
                  <td>
                    <span className={`badge-status ${(contract.status || "").toLowerCase().replace(/\s+/g, "-")}`}>
                      {contract.status || "—"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="contract-register-footer">
        <Pager page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
        {selectedId && (
          <span className="contract-register-hint">Selected contract is shown in Contract Detail.</span>
        )}
      </div>
    </section>
  );
}
