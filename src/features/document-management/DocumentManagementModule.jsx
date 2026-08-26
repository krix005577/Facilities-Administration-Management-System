import { useState } from "react";
import DocumentManagementPanel from "./DocumentManagementPanel.jsx";
import ArchiveViewer from "./ArchiveViewer.jsx";
import { DOCS_KEY, ADMIN_CATEGORIES } from "./constants.js";

export default function DocumentManagementModule() {
  const [viewMode, setViewMode] = useState("documents"); // "documents" or "archives"

  return (
    <div>
      <div className="page-header">
        <h1>Document Management Hub (DMS)</h1>
        <p>Index, archive, and retrieve facility operations telemetry records, organized by document type.</p>
      </div>
      
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button 
          className={`btn ${viewMode === "documents" ? "btn-primary" : "btn-secondary"} btn-sm`}
          onClick={() => setViewMode("documents")}
        >
          Documents Management
        </button>
        <button 
          className={`btn ${viewMode === "archives" ? "btn-primary" : "btn-secondary"} btn-sm`}
          onClick={() => setViewMode("archives")}
        >
          Global Archives
        </button>
      </div>

      {viewMode === "documents" && (
        <DocumentManagementPanel
          title=""
          description=""
          storageKey={DOCS_KEY}
          categories={ADMIN_CATEGORIES}
          formHeading="Index New Asset Information File"
          searchPlaceholder="Search documents by name..."
          deleteConfirmMessage="Permanently strip file from internal storage nodes?"
        />
      )}
      
      {viewMode === "archives" && <ArchiveViewer />}
    </div>
  );
}
