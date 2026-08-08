export default function LegalDocModal({ document: doc, index, onClose, onArchive }) {
  if (!doc) return null;

  return (
    <div className="modal-overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>{doc.name}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          <div className="doc-info-grid">
            <div>
              <span className="doc-info-label">Document Number</span>
              <span>{doc.number}</span>
            </div>
            <div>
              <span className="doc-info-label">Issue Date</span>
              <span>{doc.issue}</span>
            </div>
            <div>
              <span className="doc-info-label">Expiration Date</span>
              <span>{doc.expiry}</span>
            </div>
            <div>
              <span className="doc-info-label">Uploaded By</span>
              <span>{doc.uploader}</span>
            </div>
            <div>
              <span className="doc-info-label">Status</span>
              <span>{doc.status}</span>
            </div>
          </div>
          <div className="pdf-preview-box">PDF Preview Unavailable in Prototype Mode</div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => window.alert("Downloading document...")}>
            Download
          </button>
          <button className="btn btn-secondary" onClick={() => window.alert("Document metadata updated.")}>
            Update
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              onArchive(index);
              onClose();
            }}
          >
            Archive
          </button>
        </div>
      </div>
    </div>
  );
}
