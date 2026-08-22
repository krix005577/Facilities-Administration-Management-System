import { useEffect, useState } from "react";
import api from "../../lib/api.js";
import { useReservations } from "./useReservations.js";
import { useMaintenance } from "./useMaintenance.js";
import { useCurrentRole } from "./useCurrentRole.js";
import { useJobOrders } from "./useJobOrders.js";
import { useJobNotifications } from "./useJobNotifications.js";
import { useCurrentStaff } from "./useCurrentStaff.js";
import { useFacilities } from "./useFacilities.js";
import CalendarTab from "./tabs/CalendarTab.jsx";
import NewReservationTab from "./tabs/NewReservationTab.jsx";
import FacilitiesManagementTab from "./tabs/FacilitiesManagementTab.jsx";
import MaintenanceTab from "./tabs/MaintenanceTab.jsx";
import JobOrdersTab from "./tabs/JobOrdersTab.jsx";
import HistoryTab from "./tabs/HistoryTab.jsx";
import BookingsTab from "./tabs/BookingsTab.jsx";
import { ROLE_KEY } from "./constants.js";
import { useReservationActivityLogs } from "./useReservationActivityLogs.js";

function readRole() {
  return (typeof window !== "undefined" && localStorage.getItem(ROLE_KEY)) || "hr";
}

export default function FacilityReservationModule() {
  // Maintenance staff no longer has the Facility Reservation module in the
  // sidebar (see app-shell.html) — their only entry point into this
  // component is the standalone "Job Orders" link, so they should always
  // land on res-joborders rather than the default list view.
  const [activeSubtab, setActiveSubtab] = useState(() => {
  const role = readRole();

  if (role === "maintenance_staff") {
    return "res-joborders";
  }

  if (role === "admin") {
    return "res-facilities";
  }

  return "res-new";
});
  const [editingIndex, setEditingIndex] = useState(null);
  const [prefillFacility, setPrefillFacility] = useState(null);
  const [toast, setToast] = useState(null);
  

  const role = useCurrentRole();
  const isAdmin = role === "admin";
  const isHR = role === "hr";
  const isMaintenanceStaff = role === "maintenance_staff";

  const [reservations, reservationActions] = useReservations();

  const {
    activityLogs,
    loading: activityLogsLoading,
    refresh: refreshActivityLogs,
  } = useReservationActivityLogs(isAdmin);

  console.log("RESERVATIONS:", reservations);

  const { loading: reservationsLoading } = reservationActions;
  const pendingReservationCount = reservations.filter(
    (reservation) => reservation.status === "Pending"
  ).length;
  const [maintenance, maintenanceActions] = useMaintenance();
  const [jobOrders, jobOrderActions] = useJobOrders();
  const [notifications, notificationActions] = useJobNotifications();
  const [currentStaff, setCurrentStaff] = useCurrentStaff();
  const [facilities, facilitiesActions] = useFacilities();

  // Admin cannot create reservations. If a role switch leaves
  // "New Reservation" selected, move to Facilities Management.
  useEffect(() => {
    if (isAdmin && activeSubtab === "res-new") {
      setActiveSubtab("res-facilities");
    }
  }, [isAdmin, activeSubtab]);

  // Maintenance staff only has Job Orders in this module now — if a role
  // switch (or a stale subtab from a previous session) leaves them on
  // anything else, snap back to res-joborders. Job Orders itself, and the
  // data it reads/writes (useJobOrders, useMaintenance), is unchanged —
  // this only affects which subtab is selected.
  useEffect(() => {
    if (isMaintenanceStaff && activeSubtab !== "res-joborders") setActiveSubtab("res-joborders");
  }, [isMaintenanceStaff, activeSubtab]);

  // Bridge: the left sidebar's submenu buttons (outside this component,
  // rendered by the legacy shell markup) are the original entry points for
  // switching sub-tabs. Listening for their clicks keeps that nav working
  // without this module needing to reach into the legacy script.
  useEffect(() => {
  const buttons = document.querySelectorAll(
    '.submenu-item[data-target="reservation"]'
  );

  function handleClick(e) {
    const subtab = e.currentTarget.getAttribute("data-subtab");

    if (subtab) {
      setEditingIndex(null);
      setPrefillFacility(null);
      setActiveSubtab(subtab);
    }
  }

  buttons.forEach((b) => b.addEventListener("click", handleClick));

  return () =>
    buttons.forEach((b) =>
      b.removeEventListener("click", handleClick)
    );
}, []);

// ITO ANG BAGONG USEEFFECT
useEffect(() => {
  const reservationMenu = document.querySelector(
    '.menu-dropdown[data-role="admin hr"] .menu-item[data-target="reservation"]'
  );

  const bookingsMenu = document.querySelector(
    '.submenu-item[data-target="reservation"][data-subtab="res-bookings"]'
  );

  if (!reservationMenu || !bookingsMenu) return;

  const label = reservationMenu.querySelector(".dropdown-label");

  if (!label) return;

  function updateBadge() {
    const dropdown = reservationMenu.closest(".menu-dropdown");

    const isExpanded =
      dropdown?.classList.contains("open");

    label
      .querySelector(".reservation-pending-dot")
      ?.remove();

    bookingsMenu
      .querySelector(".reservation-pending-badge")
      ?.remove();

    if (pendingReservationCount <= 0) return;

    const message = `${pendingReservationCount} ${
      pendingReservationCount === 1
        ? "reservation"
        : "reservations"
    } awaiting approval`;

    if (isExpanded) {
      const badge = document.createElement("span");

      badge.className = "reservation-pending-badge";
      badge.textContent = pendingReservationCount;
      badge.title = message;

      bookingsMenu.appendChild(badge);
    } else {
      const dot = document.createElement("span");

      dot.className = "reservation-pending-dot";
      dot.title = message;

      label.appendChild(dot);
    }
  }

  updateBadge();

  reservationMenu.addEventListener("click", updateBadge);

  const dropdown = reservationMenu.closest(".menu-dropdown");

  const observer = new MutationObserver(() => {
    updateBadge();
  });

  if (dropdown) {
    observer.observe(dropdown, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  return () => {
    reservationMenu.removeEventListener(
      "click",
      updateBadge
    );

    observer.disconnect();
  };
}, [pendingReservationCount]);

  function handleFormDone() {
    const isEditing =
      editingIndex !== null && editingIndex !== undefined;

    setEditingIndex(null);
    setPrefillFacility(null);
    setActiveSubtab("res-calendar");

    setToast({
      type: "success",
      message: isEditing
        ? "Reservation updated successfully."
        : "Reservation submitted successfully.",
    });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  function handleEdit(id) {
    const reservation = reservations.find((r) => r.id === id);

    if (!reservation) return;

    setEditingIndex(id);
    setPrefillFacility(null);
    setActiveSubtab("res-new");
  }

  return (
    <div>
      {toast && (
        <div
          style={{
            position: "fixed",
            right: 24,
            bottom: 24,
            zIndex: 1100,
            minWidth: 300,
            maxWidth: 420,
            padding: "14px 18px",
            borderRadius: 8,
            backgroundColor:
              toast.type === "success"
                ? "#198754"
                : "#dc3545",
            color: "#fff",
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          {toast.message}
        </div>
      )}

      <div className="page-header">
        {isMaintenanceStaff ? (
          <>
            <h1>Job Orders</h1>
            <p>View, accept, and update the maintenance job orders assigned to you.</p>
          </>
        ) : (
          <>
            <h1>Facilities Reservation</h1>
            <p>Book, track, and monitor structural asset utilization across the organization.</p>
          </>
        )}
      </div>

            {activeSubtab === "res-calendar" && !isMaintenanceStaff && (
              <CalendarTab
                reservations={reservations}
                actions={reservationActions}
                onEdit={handleEdit}
              />
            )}

            {activeSubtab === "res-bookings" && isAdmin && (
              <BookingsTab
              reservations={reservations}
              actions={reservationActions}
              isAdmin={isAdmin}
              onEdit={handleEdit}
              loading={reservationsLoading}
              onActivityLogRefresh={refreshActivityLogs}
            />
            )}

      {activeSubtab === "res-new" && !isAdmin && !isMaintenanceStaff && (
        <NewReservationTab
          reservations={reservations}
          actions={reservationActions}
          editingIndex={editingIndex}
          prefillFacility={prefillFacility}
          facilities={facilities}
          onDone={handleFormDone}
        />
      )}
      
      
      {activeSubtab === "res-facilities" && (isAdmin || isHR) && (
        <FacilitiesManagementTab facilities={facilities} actions={facilitiesActions} reservations={reservations} />
      )}
      {activeSubtab === "res-maintenance" && (isAdmin || isHR) && (
        <MaintenanceTab
          maintenance={maintenance}
          actions={maintenanceActions}
          isAdmin={isAdmin}
          isHR={isHR}
        />
      )}
      {activeSubtab === "res-joborders" && (isAdmin || isHR || isMaintenanceStaff) && (
        <JobOrdersTab
          isAdmin={isAdmin}
          isHR={isHR}
          isMaintenanceStaff={isMaintenanceStaff}
          jobOrders={jobOrders}
          jobOrderActions={jobOrderActions}
          maintenance={maintenance}
          notifications={notifications}
          notificationActions={notificationActions}
          currentStaff={currentStaff}
          setCurrentStaff={setCurrentStaff}
        />
      )}
      {activeSubtab === "res-history" && !isMaintenanceStaff && (
        <HistoryTab
          reservations={reservations}
          actions={reservationActions}
          isAdmin={isAdmin}
          activityLogs={activityLogs}
          activityLogsLoading={activityLogsLoading}
        />
      )}
    </div>
  );
}
