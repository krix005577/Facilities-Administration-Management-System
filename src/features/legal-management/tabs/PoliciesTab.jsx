import { POLICIES } from "../constants.js";

export default function PoliciesTab() {
  return (
    <div className="file-grid">
      {POLICIES.map((name) => (
        <div className="file-card" key={name}>
          <div>
            <div className="file-title">📘 {name}</div>
            <div className="file-date">Company Policy Document</div>
          </div>
          <div className="file-actions">
            <button className="btn btn-secondary btn-sm" onClick={() => window.alert(`Opening ${name}...`)}>
              View
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => window.alert(`Downloading ${name}...`)}>
              Download
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
