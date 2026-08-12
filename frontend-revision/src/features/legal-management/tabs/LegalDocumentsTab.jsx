import { useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import { DOC_CATEGORIES } from "../constants.js";

export default function LegalDocumentsTab({ documents, actions, onView }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return documents
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.name.toLowerCase().includes(s))
      .filter(({ item }) => !category || item.category === category);
  }, [documents, search, category]);

  const { page, totalPages, start, setPage } = usePager(filtered.length);
  const visible = filtered.slice(start, start + 8);

  function handleUpload() {
    const name = window.prompt("Enter the new legal document name:");
    if (!name) return;
    actions.add(name);
  }

  return (
    <div className="card-panel">
      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="category-select" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {DOC_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={handleUpload}>
          + Upload Document
        </button>
      </div>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Document Name</th>
              <th>Category</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No documents match your search.
                </td>
              </tr>
            ) : (
              visible.map(({ item, index }) => (
                <tr key={`${item.number}-${index}`}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{item.category}</td>
                  <td>
                    <span className={`badge-status ${item.status.toLowerCase()}`}>{item.status}</span>
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => onView(index)}>
                      View
                    </button>{" "}
                    <button className="btn btn-secondary btn-sm" onClick={() => window.alert("Downloading document...")}>
                      Download
                    </button>{" "}
                    <button className="btn btn-danger btn-sm" onClick={() => actions.archive(index)}>
                      Archive
                    </button>
                  </td>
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
