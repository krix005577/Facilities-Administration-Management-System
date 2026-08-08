// Mirrors the legacy buildDocumentSections(): groups the (already
// filtered) documents by category, one <div class="doc-section"> per
// category, each with its own header + file-card grid.
export default function DocumentSections({ documents, onArchive, onRestore, viewMode }) {
  if (documents.length === 0) {
    const emptyMsg = viewMode === "archived" 
      ? "No archived documents found."
      : "No documents found for this search or type.";
    return <div className="doc-empty-state">{emptyMsg}</div>;
  }

  const categories = [...new Set(documents.map((d) => d.category || "Uncategorized"))];

  function handleArchive(id) {
    if (window.confirm("Archive this document?")) {
      onArchive(id);
    }
  }

  function handleRestore(id) {
    if (window.confirm("Restore this document?")) {
      onRestore(id);
    }
  }

  return (
    <div>
      {categories.map((cat) => {
        const items = documents.filter((d) => (d.category || "Uncategorized") === cat);
        if (items.length === 0) return null;
        return (
          <div className="doc-section" key={cat}>
            <div className="doc-section-header">
              <h3>{cat}</h3>
              <span className="doc-section-count">{items.length}</span>
            </div>
            <div className="file-grid">
              {items.map((item) => (
                <div className="file-card" key={item.id}>
                  <div>
                    <div className="file-title">📄 {item.name}</div>
                    <div className="file-date">
                      {viewMode === "archived" && item.archivedDate
                        ? `Archived: ${item.archivedDate}`
                        : `Indexed: ${item.date}`}
                    </div>
                  </div>
                  <div className="file-actions">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        window.alert("Downloading record file mock binary pipeline streams...")
                      }
                    >
                      Download
                    </button>
                    {viewMode === "archived" ? (
                      <button className="btn btn-secondary btn-sm" onClick={() => handleRestore(item.id)}>
                        Restore
                      </button>
                    ) : (
                      <button className="btn btn-danger btn-sm" onClick={() => handleArchive(item.id)}>
                        Archive
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
