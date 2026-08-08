import { useMemo, useState } from "react";
import { usePager } from "./usePager.js";
import Pager from "./Pager.jsx";

// Mirrors the legacy renderComplianceFiles(): a read-only combined view of
// Document Management, HR Document Section, and Legal Management records,
// tagged by source.
export default function RecordsOnFilePanel({ docs, docsHr, legalDocs }) {
  const [search, setSearch] = useState("");

  const combined = useMemo(
    () => [
      ...docs.map((d) => ({ name: d.name, source: "Document Management", date: d.date })),
      ...docsHr.map((d) => ({ name: d.name, source: "HR Document Section", date: d.date })),
      ...legalDocs.map((d) => ({ name: d.name, source: "Legal Management", date: d.issue })),
    ],
    [docs, docsHr, legalDocs]
  );

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return combined.filter((item) => !s || `${item.name} ${item.source}`.toLowerCase().includes(s));
  }, [combined, search]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  return (
    <div className="card-panel">
      <h2>Records on File</h2>
      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search file name or source..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>File Name</th>
              <th>Source</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={3} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No records match your search.
                </td>
              </tr>
            ) : (
              visible.map((item, i) => (
                <tr key={`${item.source}-${item.name}-${i}`}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{item.source}</td>
                  <td>{item.date}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage} />
    </div>
  );
}
