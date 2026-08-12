import { useState } from "react";

export default function DocumentTable({ documents, onArchive, onRestore, viewMode }) {
  const [activeMenu, setActiveMenu] = useState(null);

  if (documents.length === 0) {
    const emptyMsg = viewMode === "archived" 
      ? "No archived documents found."
      : "No documents found for this search or type.";
    return (
      <div className="doc-empty-state" style={{
        padding: "40px 20px",
        textAlign: "center",
        color: "var(--text-muted)",
        fontSize: "14px"
      }}>
        {emptyMsg}
      </div>
    );
  }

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

  function toggleMenu(id) {
    setActiveMenu(activeMenu === id ? null : id);
  }

  return (
    <div style={{
      backgroundColor: "var(--bg-card)",
      borderRadius: "8px",
      border: "1px solid var(--border-color)",
      overflow: "visible"
    }}>
      {/* Table Header */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 120px 140px 100px 80px 80px 40px",
        gap: "16px",
        padding: "12px 16px",
        backgroundColor: "var(--surface)",
        borderBottom: "1px solid var(--border-color)",
        alignItems: "center"
      }}>
        <div style={{
          fontSize: "10px",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "var(--text-muted)"
        }}>
          DOCUMENT
        </div>
        <div style={{
          fontSize: "10px",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "var(--text-muted)"
        }}>
          REFERENCE ID
        </div>
        <div style={{
          fontSize: "10px",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "var(--text-muted)"
        }}>
          OWNER / DEPT.
        </div>
        <div style={{
          fontSize: "10px",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "var(--text-muted)"
        }}>
          MODIFIED
        </div>
        <div style={{
          fontSize: "10px",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "var(--text-muted)"
        }}>
          LIFECYCLE
        </div>
        <div style={{
          fontSize: "10px",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "var(--text-muted)"
        }}>
          STATUS
        </div>
        <div></div>
      </div>

      {/* Table Rows */}
      {documents.map((doc, index) => (
        <div key={doc.id}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 120px 140px 100px 80px 80px 40px",
            gap: "16px",
            padding: "14px 16px",
            alignItems: "center",
            borderBottom: index < documents.length - 1 ? "1px solid var(--border-color)" : "none",
            backgroundColor: "var(--bg-card)",
            transition: "background-color 0.15s ease"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "rgba(16, 185, 129, 0.03)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "var(--bg-card)";
          }}>
            
            {/* Document Name */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "10px"
            }}>
              <span style={{ fontSize: "16px" }}>📄</span>
              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "var(--text-main)",
                  marginBottom: "2px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}>
                  {doc.name}
                </div>
                <div style={{
                  fontSize: "11px",
                  color: "var(--text-muted)"
                }}>
                  {doc.category}
                </div>
              </div>
            </div>

            {/* Reference ID */}
            <div style={{
              fontSize: "13px",
              color: "var(--text-sub)",
              fontWeight: "500"
            }}>
              DOC-{doc.id.substring(0, 6).toUpperCase()}
            </div>

            {/* Owner / Department */}
            <div>
              <div style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "var(--text-main)",
                marginBottom: "2px"
              }}>
                System
              </div>
              <div style={{
                fontSize: "11px",
                color: "var(--text-muted)"
              }}>
                {doc.category}
              </div>
            </div>

            {/* Modified Date */}
            <div style={{
              fontSize: "12px",
              color: "var(--text-sub)"
            }}>
              {viewMode === "archived" && doc.archivedDate
                ? doc.archivedDate
                : doc.date}
            </div>

            {/* Lifecycle Indicator (Progress Bar) */}
            <div style={{
              display: "flex",
              gap: "2px"
            }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{
                  height: "4px",
                  flex: 1,
                  backgroundColor: i < 2 ? "var(--primary)" : "var(--border-color)",
                  borderRadius: "2px"
                }} />
              ))}
            </div>

            {/* Status Badge */}
            <div>
              {viewMode === "archived" ? (
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 8px",
                  backgroundColor: "rgba(99, 102, 241, 0.1)",
                  color: "var(--info)",
                  borderRadius: "4px",
                  fontSize: "11px",
                  fontWeight: "600"
                }}>
                  • Archived
                </span>
              ) : (
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 8px",
                  backgroundColor: "rgba(16, 185, 129, 0.1)",
                  color: "var(--primary)",
                  borderRadius: "4px",
                  fontSize: "11px",
                  fontWeight: "600"
                }}>
                  • Active
                </span>
              )}
            </div>

            {/* Actions Menu */}
            <div style={{ position: "relative", zIndex: 50 }}>
              <button
                onClick={() => toggleMenu(doc.id)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px 8px",
                  color: "var(--text-muted)",
                  fontSize: "18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "4px",
                  transition: "all 0.15s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--surface)";
                  e.currentTarget.style.color = "var(--text-main)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                  e.currentTarget.style.color = "var(--text-muted)";
                }}
              >
                ⋯
              </button>

              {/* Dropdown Menu */}
              {activeMenu === doc.id && (
                <div style={{
                  position: "absolute",
                  top: "100%",
                  right: "0",
                  marginTop: "4px",
                  backgroundColor: "var(--bg-card)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "6px",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                  zIndex: 1000,
                  minWidth: "160px",
                  overflow: "visible"
                }}>
                  <button
                    onClick={() => {
                      // Trigger actual download
                      const element = document.createElement("a");
                      const file = new Blob([`Document: ${doc.name}\nCategory: ${doc.category}\nDate: ${doc.date}`], {type: "text/plain"});
                      element.href = URL.createObjectURL(file);
                      element.download = `${doc.name.replace(/\s+/g, "_")}.txt`;
                      document.body.appendChild(element);
                      element.click();
                      document.body.removeChild(element);
                      setActiveMenu(null);
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      padding: "10px 14px",
                      backgroundColor: "transparent",
                      border: "none",
                      textAlign: "left",
                      fontSize: "12px",
                      fontWeight: "500",
                      color: "var(--text-main)",
                      cursor: "pointer",
                      borderBottom: "1px solid var(--border-color)",
                      transition: "background-color 0.15s"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "var(--surface)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    📥 Download
                  </button>
                  {viewMode === "archived" ? (
                    <button
                      onClick={() => {
                        handleRestore(doc.id);
                        setActiveMenu(null);
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        padding: "10px 14px",
                        backgroundColor: "transparent",
                        border: "none",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "var(--primary)",
                        cursor: "pointer",
                        transition: "background-color 0.15s"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "var(--surface)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      🔄 Restore
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        handleArchive(doc.id);
                        setActiveMenu(null);
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        padding: "10px 14px",
                        backgroundColor: "transparent",
                        border: "none",
                        textAlign: "left",
                        fontSize: "12px",
                        fontWeight: "500",
                        color: "var(--danger)",
                        cursor: "pointer",
                        transition: "background-color 0.15s"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "var(--danger-10)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      📦 Archive
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
