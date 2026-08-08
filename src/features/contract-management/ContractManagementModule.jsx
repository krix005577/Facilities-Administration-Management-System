import { useEffect, useState } from "react";
import { useContracts } from "./useContracts.js";
import { useCurrentRole } from "./useCurrentRole.js";
import ContractListTab from "./tabs/ContractListTab.jsx";
import AddContractTab from "./tabs/AddContractTab.jsx";
import RenewalsTab from "./tabs/RenewalsTab.jsx";
import ContractDetailsModal from "./ContractDetailsModal.jsx";

export default function ContractManagementModule() {
  const [activeSubtab, setActiveSubtab] = useState("contract-list");
  const [editingId, setEditingId] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const [contractViewMode, setContractViewMode] = useState("active"); // "active" or "archived"

  const role = useCurrentRole();
  const isHr = role === "hr";

  const [contracts, actions] = useContracts();

  // Bridge: the left sidebar's submenu buttons (outside this component,
  // rendered by the legacy shell markup) are the entry points for switching
  // sub-tabs — same pattern as the other converted modules.
  useEffect(() => {
    const buttons = document.querySelectorAll('.submenu-item[data-target="contract"]');
    function handleClick(e) {
      const subtab = e.currentTarget.getAttribute("data-subtab");
      if (subtab) {
        setEditingId(null);
        setActiveSubtab(subtab);
      }
    }
    buttons.forEach((b) => b.addEventListener("click", handleClick));
    return () => buttons.forEach((b) => b.removeEventListener("click", handleClick));
  }, []);

  function handleEdit(id) {
    if (isHr) return; // Contract editing is admin-only, same as the legacy editContract() guard
    setEditingId(id);
    setActiveSubtab("contract-add");
  }

  function handleArchive(id) {
    if (isHr) return; // Contract archive is admin-only
    actions.archive(id);
  }

  function handleRestore(id) {
    if (isHr) return; // Contract restore is admin-only
    actions.restore(id);
  }

  function handleResolveTermination(id, action) {
    actions.resolveTermination(id, action);
    setViewingId(null);
  }

  const viewingContract = contracts.find((c) => c.id === viewingId) || null;

  return (
    <div>
      <div className="page-header">
        <h1>Contract Registry Systems (CMS)</h1>
        <p>Formal service level documentation registry metrics.</p>
      </div>

      {activeSubtab === "contract-list" && (
        <ContractListTab
          contracts={contracts}
          isHr={isHr}
          onView={setViewingId}
          onEdit={handleEdit}
          onArchive={handleArchive}
          onRestore={handleRestore}
          viewMode={contractViewMode}
          onViewModeChange={setContractViewMode}
        />
      )}
      {activeSubtab === "contract-add" && (
        <AddContractTab
          contracts={contracts}
          editingId={editingId}
          actions={actions}
          onDone={() => setEditingId(null)}
        />
      )}
      {activeSubtab === "contract-renewals" && (
        <RenewalsTab contracts={contracts} onRenew={actions.renew} onArchive={actions.archive} />
      )}

      <ContractDetailsModal
        contract={viewingContract}
        onClose={() => setViewingId(null)}
        onAddAttachment={actions.addAttachment}
        onResolveTermination={handleResolveTermination}
      />
    </div>
  );
}
