import { useEffect, useState } from "react";
import { useVisitors } from "./useVisitors.js";
import { useCurrentRole } from "./useCurrentRole.js";
import RegistrationTab from "./tabs/RegistrationTab.jsx";
import VisitorListTab from "./tabs/VisitorListTab.jsx";
import VisitorDetailsModal from "./VisitorDetailsModal.jsx";
import VisitorPassModal from "./VisitorPassModal.jsx";
import VisitorCardsTab from "./tabs/VisitorCardsTab.jsx";


export default function VisitorManagementModule() {
  const [activeSubtab, setActiveSubtab] = useState("vis-registration");
  const [editingId, setEditingId] = useState(null);
  const [viewingId, setViewingId] = useState(null);
  const [passId, setPassId] = useState(null);

  const role = useCurrentRole();
  const isAdmin = role === "admin";

  const [visitors, actions] = useVisitors();

  // Admin is monitoring-only here — if a role switch leaves "Visitor
  // Registration" selected, fall back to the list, same as the legacy
  // applyRole() did.
  useEffect(() => {
    if (isAdmin && activeSubtab === "vis-registration") setActiveSubtab("vis-list");
  }, [isAdmin, activeSubtab]);

  // Bridge: the left sidebar's submenu buttons (outside this component,
  // rendered by the legacy shell markup) are the entry points for switching
  // sub-tabs — same pattern as the Facility Reservation module.
  useEffect(() => {
    const buttons = document.querySelectorAll('.submenu-item[data-target="visitor"]');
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
    setEditingId(id);
    setActiveSubtab("vis-registration");
  }

  function handlePrintPassFromDetails(id) {
    setViewingId(null);
    setPassId(id);
  }

  const viewingVisitor = visitors.find((v) => v.id === viewingId) || null;
  const passVisitor = visitors.find((v) => v.id === passId) || null;

  return (
    <div>
      <div className="page-header">
        <h1>Visitor Management System (VMS)</h1>
        <p>Register, sign-in, sign-out, and monitor outside personnel entries.</p>
      </div>

      {activeSubtab === "vis-registration" && !isAdmin && (
        <RegistrationTab
          visitors={visitors}
          editingId={editingId}
          actions={actions}
          isAdmin={isAdmin}
          onDone={() => setEditingId(null)}
        />
      )}
      {activeSubtab === "vis-list" && (
        <VisitorListTab
          visitors={visitors}
          isAdmin={isAdmin}
          onView={setViewingId}
          onEdit={handleEdit}
          onCheckIn={actions.checkIn}
          onCheckOut={actions.checkOut}
          onPrintPass={setPassId}
        />
      )}
      {activeSubtab === "vis-cards" && (
        <VisitorCardsTab />
      )}

      <VisitorDetailsModal
        visitor={viewingVisitor}
        onClose={() => setViewingId(null)}
        onPrintPass={handlePrintPassFromDetails}
      />
      <VisitorPassModal visitor={passVisitor} onClose={() => setPassId(null)} />
    </div>
  );
}
