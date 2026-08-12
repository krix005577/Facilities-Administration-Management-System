import { useMemo, useState } from "react";
import { useEmbeddedDataList } from "./useEmbeddedDataList.js";

const DOCS_KEY = "fa_documents";
const DOCS_HR_KEY = "fa_documents_hr";
const CONTRACTS_KEY = "fa_contracts";

export default function ArchiveViewer() {
  const [documents] = useEmbeddedDataList(DOCS_KEY);
  const [documentsHr] = useEmbeddedDataList(DOCS_HR_KEY);
  const [contracts] = useEmbeddedDataList(CONTRACTS_KEY);
  
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState(""); // "", "documents", "contracts"

  const archivedDocs = useMemo(() => {
    return [
      ...documents.filter(d => d.archived).map(d => ({
        id: d.id,
        type: "Document (Admin)",
        name: d.name,
        category: d.category,
        date: d.archivedDate || d.date,
        source: "documents",
      })),
      ...documentsHr.filter(d => d.archived).map(d => ({
        id: d.id,
        type: "Document (HR)",
        name: d.name,
        category: d.category,
        date: d.archivedDate || d.date,
        source: "documents_hr",
      })),
      ...contracts.filter(c => c.archived).map(c => ({
        id: c.id,
        type: "Contract",
        name: `${c.number} - ${c.name}`,
        category: c.type,
        date: c.archivedDate || c.end,
        source: "contracts",
      })),
    ];
  }, [documents, documentsHr, contracts]);

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return archivedDocs
      .filter(item => item.name.toLowerCase().includes(s))
      .filter(item => !sourceFilter || item.source === sourceFilter);
  }, [archivedDocs, search, sourceFilter]);

  if (archivedDocs.length === 0) {
    return (
      <div className="card-panel" style={{ textAlign: "center", padding: 40 }}>
        <p style={{ fontSize: 16, color: "var(--text-muted)" }}>
          No archived items yet. Archive documents, contracts, or reports to see them here.
        </p>
      </div>
    );
  }

  return (
    <div className="card-panel">
      <h2 style={{ marginBottom: 16 }}>Global Archives</h2>
      <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>
        View all archived items from Document Management and Contract Management modules.
      </p>

      <div className="toolbar-row" style={{ marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div className="search-box" style={{ flex: "1 1 250px", minWidth: 200 }}>
          <input
            type="text"
            placeholder="Search archived items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="category-select"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
        >
          <option value="">All Sources</option>
          <option value="documents">Documents (Admin)</option>
          <option value="documents_hr">Documents (HR)</option>
          <option value="contracts">Contracts</option>
        </select>
      </div>

      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Name</th>
              <th>Category</th>
              <th>Archived Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No archived items match your search.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={`${item.source}-${item.id}`}>
                  <td>
                    <span style={{ fontSize: 12, padding: "2px 6px", borderRadius: 3, backgroundColor: "var(--bg-light)" }}>
                      {item.type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 500 }}>{item.name}</td>
                  <td style={{ fontSize: 12 }}>{item.category || "—"}</td>
                  <td style={{ fontSize: 12 }}>{item.date || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 16, padding: 12, backgroundColor: "var(--bg-light)", borderRadius: 4, fontSize: 12, color: "var(--text-muted)" }}>
        <strong>Total Archived Items:</strong> {archivedDocs.length}
      </div>
    </div>
  );
}
