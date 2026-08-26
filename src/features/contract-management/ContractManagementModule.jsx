import { useEffect, useMemo, useState } from "react";
import { useContracts } from "./useContracts.js";
import { useCurrentRole } from "./useCurrentRole.js";
import ContractListTab from "./tabs/ContractListTab.jsx";
import AddContractTab from "./tabs/AddContractTab.jsx";
import RenewalsTab from "./tabs/RenewalsTab.jsx";
import ContractDetailsModal from "./ContractDetailsModal.jsx";

function getDaysUntil(dateValue) {
  if (!dateValue) return null;
  const end = new Date(dateValue);
  if (Number.isNaN(end.getTime())) return null;
  return Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function getContractValue(contract) {
  const value = contract?.value ?? contract?.amount ?? contract?.annualValue;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.replace(/[₱,\s]/g, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function formatCurrency(value) {
  if (value == null) return "—";
  return `₱${value.toLocaleString("en-PH", { maximumFractionDigits: 2 })}`;
}

export default function ContractManagementModule() {
  const [activeSubtab, setActiveSubtab] = useState("contract-list");
  const [editingId, setEditingId] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const [contractViewMode, setContractViewMode] = useState("active");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const role = useCurrentRole();
  const isHr = role === "hr";
  const [contracts, actions] = useContracts();

  useEffect(() => {
    const buttons = document.querySelectorAll('.submenu-item[data-target="contract"]');

    function handleClick(e) {
      const subtab = e.currentTarget.getAttribute("data-subtab");
      if (subtab) {
        if (subtab === "contract-list" || subtab === "contract-renewals") {
          setEditingId(null);
          setActiveSubtab(subtab);
        }
      }
    }

    buttons.forEach((button) => button.addEventListener("click", handleClick));
    return () => buttons.forEach((button) => button.removeEventListener("click", handleClick));
  }, []);

  function handleEdit(id) {
    if (isHr) return;
    setEditingId(id);
    setIsAddModalOpen(true);
  }

  function handleArchive(id) {
    if (isHr) return;
    actions.archive(id);
    setViewingId(null);
  }

  function handleRestore(id) {
    if (isHr) return;
    actions.restore(id);
  }

  function handleResolveTermination(id, action) {
    actions.resolveTermination(id, action);
    setViewingId(null);
  }

  const activeContracts = useMemo(
    () => contracts.filter((contract) => !contract.archived && contract.status === "Active"),
    [contracts]
  );

  const expiringIn60Days = useMemo(
    () =>
      contracts.filter((contract) => {
        if (contract.archived || contract.status === "Expired" || contract.status === "Terminated") {
          return false;
        }
        const days = getDaysUntil(contract.end);
        return days != null && days >= 0 && days <= 60;
      }),
    [contracts]
  );

  const totalContractValue = useMemo(
    () =>
      contracts
        .filter((contract) => !contract.archived)
        .map(getContractValue)
        .filter((value) => value != null)
        .reduce((sum, value) => sum + value, 0),
    [contracts]
  );

  const hasContractValues = contracts.some(
    (contract) => !contract.archived && getContractValue(contract) != null
  );

  const pendingLegalReview = useMemo(
    () =>
      contracts.filter(
        (contract) =>
          !contract.archived &&
          ["Pending Approval", "Legal Review"].includes(contract.status)
      ),
    [contracts]
  );

  const viewingContract = contracts.find((contract) => contract.id === viewingId) || null;

  return (
    <div className="contract-management-page">
      {activeSubtab === "contract-list" && (
        <>
          <div className="contract-page-heading">
            <div>
              <h1>Contract Management</h1>
              <p>Creates, executes, and tracks lease, vendor, and client-facing contracts from draft through signature, payment setup, and renewal.</p>
            </div>
            {!isHr && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingId(null);
                  setIsAddModalOpen(true);
                }}
              >
                + New Contract
              </button>
            )}
          </div>

          <div className="kpi-grid contract-kpi-grid">
            <div className="kpi-card">
              <div className="kpi-title">Active Contracts</div>
              <div className="kpi-value">{activeContracts.length}</div>
              <div className="kpi-sub">
                {contracts.length ? `across ${new Set(contracts.map((contract) => contract.type).filter(Boolean)).size} contract types` : "No contract records"}
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-title">Expiring in 60 Days</div>
              <div className="kpi-value warning">{expiringIn60Days.length}</div>
              <div className="kpi-sub">
                {expiringIn60Days.length ? "renewal decision needed" : "No renewal decisions pending"}
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-title">Total Contract Value</div>
              <div className="kpi-value">{hasContractValues ? formatCurrency(totalContractValue) : "—"}</div>
              <div className="kpi-sub">Based on available contract values</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-title">Pending Legal Review</div>
              <div className="kpi-value">{pendingLegalReview.length}</div>
              <div className="kpi-sub">
                {pendingLegalReview.length ? "contracts awaiting review" : "No contracts awaiting review"}
              </div>
            </div>
          </div>

          <div className="contract-dashboard-grid">
            <ContractListTab
              contracts={contracts}
              isHr={isHr}
              onView={setViewingId}
              onEdit={handleEdit}
              onArchive={handleArchive}
              onRestore={handleRestore}
              viewMode={contractViewMode}
              onViewModeChange={setContractViewMode}
              selectedId={viewingId}
            />

            <section className="card-panel contract-detail-panel">
              <div className="contract-panel-heading">
                <h2>Contract Detail</h2>
                <span>{viewingContract?.number || "—"}</span>
              </div>

              {viewingContract ? (
                <div className="contract-detail-content">
                  <div className="contract-detail-field">
                    <span>Contract Title</span>
                    <strong>{viewingContract.name || "—"}</strong>
                  </div>
                  <div className="contract-detail-field">
                    <span>Contract Type</span>
                    <strong>{viewingContract.type || "—"}</strong>
                  </div>
                  <div className="contract-detail-field">
                    <span>Counterparty</span>
                    <strong>{viewingContract.party || "—"}</strong>
                  </div>
                  <div className="contract-detail-field">
                    <span>Start / End Date</span>
                    <strong>{viewingContract.start || "—"} → {viewingContract.end || "—"}</strong>
                  </div>
                  <div className="contract-detail-field">
                    <span>Value &amp; Payment Terms</span>
                    <strong>{formatCurrency(getContractValue(viewingContract))}</strong>
                    <small>{viewingContract.paymentTerms || "—"}</small>
                  </div>
                  <div className="contract-detail-field">
                    <span>Renewal Status</span>
                    <strong>{viewingContract.renewalOption || "—"}</strong>
                  </div>
                  <div className="contract-detail-field">
                    <span>Status</span>
                    <strong>
                      <span className={`badge-status ${(viewingContract.status || "").toLowerCase().replace(/\s+/g, "-")}`}>
                        {viewingContract.status || "—"}
                      </span>
                    </strong>
                  </div>
                  <div className="contract-detail-field">
                    <span>Linked Legal Case</span>
                    <strong>{viewingContract.legalCase || "—"}</strong>
                  </div>
                  <div className="contract-detail-actions">
                    {!isHr && !viewingContract.archived && (
                      <>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(viewingContract.id)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleArchive(viewingContract.id)}>
                          Archive
                        </button>
                      </>
                    )}
                    {!isHr && viewingContract.archived && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleRestore(viewingContract.id)}>
                        Restore
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="contract-empty-detail">
                  <strong>No contract selected</strong>
                  <span>Select a contract from the register to view its details.</span>
                </div>
              )}
            </section>
          </div>

          <section className="contract-ai-insights card-panel">
            <div className="contract-ai-heading">
              <div className="contract-ai-title">
                <span className="contract-ai-icon" aria-hidden="true">🤖</span>
                <div>
                  <h2>AI Insights<span className="contract-ai-record">{viewingContract?.number ? ` — ${viewingContract.number}` : ""}</span></h2>
                  <p>Extracted from the signed contract document via OCR + LLM analysis</p>
                </div>
              </div>
              <span className="contract-ai-confidence">
                {viewingContract?.aiConfidence != null ? `${viewingContract.aiConfidence}% confidence` : "—"}
              </span>
            </div>

            <div className="contract-ai-body">
              <div className="contract-ai-summary">
                {viewingContract?.aiSummary || "—"}
              </div>


              <div className="contract-ai-findings">
                <div className="contract-ai-row">
                  <div>
                    <span>Suggested End Date</span>
                    <strong>{viewingContract?.aiSuggestedEndDate || "—"} {viewingContract?.aiEndDateConfidence != null && <em>{viewingContract.aiEndDateConfidence}%</em>}</strong>
                  </div>
                  <div className="contract-ai-row-actions">
                    <button type="button" className="btn btn-success btn-sm" disabled={!viewingContract?.aiSuggestedEndDate}>✓ Confirm</button>
                  </div>
                </div>

                <div className="contract-ai-row">
                  <div>
                    <span>Suggested Status</span>
                    <strong>{viewingContract?.aiSuggestedStatus || "—"} {viewingContract?.aiStatusConfidence != null && <em>{viewingContract.aiStatusConfidence}%</em>}</strong>
                  </div>
                  <div className="contract-ai-row-actions">
                    <button type="button" className="btn btn-success btn-sm" disabled={!viewingContract?.aiSuggestedStatus}>✓ Confirm</button>
                  </div>
                </div>

                <div className="contract-ai-row">
                  <div>
                    <span>Renewal Clause Detected</span>
                    <strong>{viewingContract?.aiRenewalClause || "—"} {viewingContract?.aiRenewalConfidence != null && <em>{viewingContract.aiRenewalConfidence}%</em>}</strong>
                  </div>
                  <div className="contract-ai-row-actions">
                    <button type="button" className="btn btn-success btn-sm" disabled={!viewingContract?.aiRenewalClause}>✓ Confirm</button>
                  </div>
                </div>
              </div>

              <div className="contract-ai-footer">
                <span>Last analyzed: {viewingContract?.aiLastAnalyzed || "—"}</span>
                <button type="button" className="btn btn-link btn-sm" disabled={!viewingContract}>
                  ↻ Re-analyze document
                </button>
              </div>
            </div>
          </section>

        </>
      )}

      {activeSubtab === "contract-renewals" && (
        <RenewalsTab
          contracts={contracts}
          onRenew={actions.renew}
          onArchive={actions.archive}
        />
      )}

      <ContractDetailsModal
        contract={viewingContract}
        onClose={() => setViewingId(null)}
        onAddAttachment={actions.addAttachment}
        onResolveTermination={handleResolveTermination}
      />

      {isAddModalOpen && (
        <AddContractTab
          contracts={contracts}
          editingId={editingId}
          actions={actions}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingId(null);
          }}
          onDone={() => {
            setIsAddModalOpen(false);
            setEditingId(null);
            setActiveSubtab("contract-list");
          }}
        />
      )}
    </div>
  );
}
