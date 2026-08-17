export default function RecordsComplianceModule() {
  return (
    <div className="records-compliance-dashboard">
      <div className="records-compliance-header">
        <div>
          <h1>Records Retention &amp; Compliance</h1>
          <p>Tracks how long every filed document must be kept, when it comes up for review or lawful disposal, and whether it still satisfies its legal basis.</p>
        </div>
        <button type="button" className="btn btn-primary records-new-schedule">+ New Retention Schedule</button>
      </div>

      <div className="records-kpi-grid">
        <div className="records-kpi-card">
          <div className="records-kpi-label">DOCUMENTS TRACKED</div>
          <div className="records-kpi-value">0</div>
          <div className="records-kpi-note">No retention records</div>
        </div>
        <div className="records-kpi-card">
          <div className="records-kpi-label">DUE FOR REVIEW</div>
          <div className="records-kpi-value">0</div>
          <div className="records-kpi-note">No schedules due for review</div>
        </div>
        <div className="records-kpi-card">
          <div className="records-kpi-label">DUE FOR DISPOSAL</div>
          <div className="records-kpi-value">0</div>
          <div className="records-kpi-note">No schedules due for disposal</div>
        </div>
        <div className="records-kpi-card">
          <div className="records-kpi-label">COMPLIANCE RATE</div>
          <div className="records-kpi-value">0%</div>
          <div className="records-kpi-note">No compliance records</div>
        </div>
      </div>

      <div className="records-main-grid">
        <section className="records-panel records-register-panel">
          <div className="records-panel-header records-register-header">
            <div className="records-register-heading">
              <h2>Retention Register</h2>
              <span>0 documents</span>
            </div>
            <div className="records-register-controls">
              <input type="search" placeholder="Search document..." aria-label="Search document" />
              <select defaultValue="" aria-label="Filter by category"><option value="">All Categories</option></select>
              <select defaultValue="" aria-label="Filter by status"><option value="">All Statuses</option></select>
            </div>
          </div>
          <div className="records-table-wrap">
            <table className="records-register-table">
              <thead>
                <tr>
                  <th>DOCUMENT</th>
                  <th>CATEGORY</th>
                  <th>OWNER DEPT.</th>
                  <th>RETENTION</th>
                  <th>NEXT ACTION</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan="7" className="records-empty-cell">
                    <div className="records-empty-state">
                      <strong>No retention records</strong>
                      <span>Retention schedule data will appear here when records are provided.</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="records-panel records-detail-panel">
          <div className="records-panel-header">
            <h2>Schedule Detail</h2>
            <span className="records-detail-collapse">—</span>
          </div>
          <div className="records-detail-empty">
            <strong>No schedule selected</strong>
            <span>Select a retention schedule from the register to view<br />its details.</span>
          </div>
        </section>
      </div>

      <section className="records-panel records-ai-panel">
        <div className="records-ai-header">
          <div>
            <h2>AI Insights</h2>
            <p>Classification and retention reasoning generated from the document's content and type</p>
          </div>
          <span className="records-ai-collapse">−</span>
        </div>
        <div className="records-ai-body">
          <div className="records-ai-summary">—</div>
          <div className="records-ai-row">
            <div><label>SUGGESTED CATEGORY</label><span>—</span></div>
            <button type="button" className="records-ai-confirm">✓ Confirm</button>
          </div>
          <div className="records-ai-row">
            <div><label>SUGGESTED RETENTION PERIOD</label><span>—</span></div>
            <button type="button" className="records-ai-confirm">✓ Confirm</button>
          </div>
          <div className="records-ai-row">
            <div><label>LEGAL BASIS MATCH</label><span>—</span></div>
            <button type="button" className="records-ai-confirm">✓ Confirm</button>
          </div>
          <div className="records-ai-row">
            <div><label>DISPOSAL RECOMMENDATION</label><span>—</span></div>
            <button type="button" className="records-ai-confirm">✓ Confirm</button>
          </div>
          <div className="records-ai-footer">
            <span>Last analyzed: —</span>
            <button type="button" className="records-ai-reanalyze">↻ Re-analyze document</button>
          </div>
        </div>
      </section>

      <section className="records-audit-section">
        <div className="records-audit-title-row">
          <h2>Audit Log</h2>
        </div>
        <div className="records-panel records-audit-panel">
          <div className="records-panel-header">
            <h2>Retention &amp; Disposal Activity</h2>
            <span>0 entries</span>
          </div>
          <div className="records-table-wrap">
            <table className="records-audit-table">
              <thead>
                <tr>
                  <th>TIMESTAMP</th>
                  <th>OFFICER</th>
                  <th>ACTION</th>
                  <th>DOCUMENT</th>
                  <th>NOTES</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan="5" className="records-audit-empty">No audit entries available.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
