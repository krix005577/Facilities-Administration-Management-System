import { useMemo, useState } from "react";
import { useDocuments } from "./useDocuments.js";
import DocumentTable from "./DocumentTable.jsx";

// Shared panel for both Document Management pages — the legacy app kept
// Admin (`fa_documents`) and HR (`fa_documents_hr`) as two structurally
// identical sections with separate storage, form ids, and category lists.
// Rather than duplicate the component tree, this one component is
// parameterized per-page (see DocumentManagementModule.jsx /
// HrDocumentManagementModule.jsx).
export default function DocumentManagementPanel({
  title,
  description,
  storageKey,
  categories,
  formHeading,
  searchPlaceholder,
  deleteConfirmMessage,
  initialData = [],
}) {
  const [documents, actions] = useDocuments(storageKey, initialData);

  const [name, setName] = useState("");
  const [category, setCategory] = useState(categories[0]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [viewMode, setViewMode] = useState("active"); // "active" or "archived"

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    const isArchived = viewMode === "archived";
    
    return documents
      .filter((d) => {
        // If archived field is missing, treat as false (not archived)
        const docArchived = d.archived === true;
        return docArchived === isArchived;
      })
      .filter((d) => d.name.toLowerCase().includes(s))
      .filter((d) => !categoryFilter || d.category === categoryFilter);
  }, [documents, search, categoryFilter, viewMode]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    actions.add(name.trim(), category);
    setName("");
    setCategory(categories[0]);
  }

  const activeCount = documents.filter(d => !d.archived).length;
  const archivedCount = documents.filter(d => d.archived).length;

  return (
    <div>
      {/* Top Toolbar with Search and Primary Actions */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        marginBottom: "24px",
        paddingBottom: "12px",
        borderBottom: "1px solid var(--border-color)"
      }}>
        <div className="search-box" style={{ 
          width: "320px",
          flexShrink: 0
        }}>
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div style={{ display: "flex", gap: "10px", marginLeft: "auto", alignItems: "center" }}>
          <button type="button" className="btn btn-secondary btn-sm">
            📁 New Folder
          </button>
          
          {/* Quick Add Document Form */}
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                padding: "7px 10px",
                borderRadius: "6px",
                border: "1px solid var(--border-color)",
                fontSize: "12px",
                color: "var(--text-sub)",
                backgroundColor: "var(--bg-card)",
                cursor: "pointer"
              }}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            
            <input
              type="text"
              placeholder="Document name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") handleSubmit(e);
              }}
              style={{
                padding: "7px 10px",
                borderRadius: "6px",
                border: "1px solid var(--border-color)",
                fontSize: "12px",
                width: "180px",
                backgroundColor: "var(--bg-card)"
              }}
            />
            
            <button 
              type="button"
              className="btn btn-primary btn-sm" 
              onClick={handleSubmit} 
              disabled={!name.trim()}
              style={{ whiteSpace: "nowrap" }}
            >
              ⬆️ Upload
            </button>
          </div>
        </div>
      </div>

      {/* Page Title and Summary Info */}
      <div style={{ marginBottom: "20px" }}>
        <h1 style={{ 
          fontSize: "24px",
          fontWeight: "700",
          color: "var(--text-main)",
          marginBottom: "4px"
        }}>
          All Documents
        </h1>
        <p style={{
          fontSize: "13px",
          color: "var(--text-muted)"
        }}>
          {activeCount + archivedCount} total documents
        </p>
      </div>

      {/* Status Tabs */}
      <div style={{
        display: "flex",
        gap: "2px",
        marginBottom: "16px",
        borderBottom: "2px solid var(--border-color)",
        flexWrap: "wrap"
      }}>
        <button 
          className={`fr-tab ${viewMode === "active" ? "active" : ""}`}
          onClick={() => setViewMode("active")}
        >
          All {activeCount}
        </button>
        <button 
          className={`fr-tab ${viewMode === "archived" ? "active" : ""}`}
          onClick={() => setViewMode("archived")}
        >
          Archived {archivedCount}
        </button>
      </div>

      {/* Filter Controls Row */}
      <div style={{
        display: "flex",
        gap: "12px",
        marginBottom: "16px",
        flexWrap: "wrap",
        alignItems: "center"
      }}>
        <select
          className="category-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{
            padding: "8px 12px",
            borderRadius: "6px",
            border: "1px solid var(--border-color)",
            fontSize: "13px",
            color: "var(--text-sub)",
            backgroundColor: "var(--bg-card)",
            cursor: "pointer"
          }}
        >
          <option value="">All Document Types</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Document Table */}
      <DocumentTable
        documents={filtered}
        onArchive={actions.archive}
        onRestore={actions.restore}
        viewMode={viewMode}
      />
    </div>
  );
}
