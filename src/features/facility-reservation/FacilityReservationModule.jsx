import { useEffect, useState } from "react";
import { useReservations } from "./useReservations.js";
import { useMaintenance } from "./useMaintenance.js";
import { useCurrentRole } from "./useCurrentRole.js";
import { useJobOrders } from "./useJobOrders.js";
import { useJobNotifications } from "./useJobNotifications.js";
import { useCurrentStaff } from "./useCurrentStaff.js";
import { useFacilities } from "./useFacilities.js";
import FacilityListTab from "./tabs/FacilityListTab.jsx";
import CalendarTab from "./tabs/CalendarTab.jsx";
import NewReservationTab from "./tabs/NewReservationTab.jsx";
import BookingsTab from "./tabs/BookingsTab.jsx";
import AvailabilityTab from "./tabs/AvailabilityTab.jsx";
import FacilitiesManagementTab from "./tabs/FacilitiesManagementTab.jsx";
import MaintenanceTab from "./tabs/MaintenanceTab.jsx";
import MaintenanceAnalyticsTab from "./tabs/MaintenanceAnalyticsTab.jsx";
import JobOrdersTab from "./tabs/JobOrdersTab.jsx";
import HistoryTab from "./tabs/HistoryTab.jsx";
import { ROLE_KEY } from "./constants.js";

function readRole() {
  return (typeof window !== "undefined" && window.__FA_RUNTIME_DATA__?.fa_role) || "hr";
}

export default function FacilityReservationModule() {
  // Maintenance staff no longer has the Facility Reservation module in the
  // sidebar (see app-shell.html) — their only entry point into this
  // component is the standalone "Job Orders" link, so they should always
  // land on res-joborders rather than the default list view.
  const [activeSubtab, setActiveSubtab] = useState(() =>
    readRole() === "maintenance_staff" ? "res-joborders" : "res-list"
  );
  const [editingIndex, setEditingIndex] = useState(null);
  const [prefillFacility, setPrefillFacility] = useState(null);

  const role = useCurrentRole();
  const isAdmin = role === "admin";
  const isHR = role === "hr";
  const isMaintenanceStaff = role === "maintenance_staff";

  const [reservations, reservationActions] = useReservations();
  const [maintenance, maintenanceActions] = useMaintenance();
  const [jobOrders, jobOrderActions] = useJobOrders();
  const [notifications, notificationActions] = useJobNotifications();
  const [currentStaff, setCurrentStaff] = useCurrentStaff();
  const [facilities, facilitiesActions] = useFacilities();

  // Admin is monitoring-only here — if a role switch leaves "New
  // Reservation" selected, fall back to the list, same as the 
  // applyRole() did.
  useEffect(() => {
    if (isAdmin && activeSubtab === "res-new") setActiveSubtab("res-list");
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
  // rendered by the 
  // switching sub-tabs. Listening for their clicks keeps that nav working
  // without this module needing to reach into the 
  useEffect(() => {
    const buttons = document.querySelectorAll('.submenu-item[data-target="reservation"]');
    function handleClick(e) {
      const subtab = e.currentTarget.getAttribute("data-subtab");
      if (subtab) {
        setEditingIndex(null);
        setPrefillFacility(null);
        setActiveSubtab(subtab);
      }
    }
    buttons.forEach((b) => b.addEventListener("click", handleClick));
    return () => buttons.forEach((b) => b.removeEventListener("click", handleClick));
  }, []);

  function handleReserve(facilityName) {
    setEditingIndex(null);
    setPrefillFacility(facilityName);
    setActiveSubtab("res-new");
  }

  function handleEdit(index) {
    setPrefillFacility(null);
    setEditingIndex(index);
    setActiveSubtab("res-new");
  }

  function handleFormDone() {
    setEditingIndex(null);
    setPrefillFacility(null);
  }

  return (
    <div>
      {activeSubtab !== "res-maintenance-analytics" && (
        <div className="page-header">
          {isMaintenanceStaff ? (
            <>
              <h1>Job Orders</h1>
              <p>View, accept, and update the maintenance job orders assigned to you.</p>
            </>
          ) : (
            <>
              <h1>Facilities Reservation</h1>
            </>
          )}
        </div>
      )}

      {activeSubtab === "res-list" && !isMaintenanceStaff && (
        <FacilityListTab
          reservations={reservations}
          maintenance={maintenance}
          isAdmin={isAdmin}
          onReserve={handleReserve}
        />
      )}
      {activeSubtab === "res-calendar" && !isMaintenanceStaff && <CalendarTab reservations={reservations} />}
      {activeSubtab === "res-new" && !isAdmin && !isMaintenanceStaff && (
        <NewReservationTab
          reservations={reservations}
          actions={reservationActions}
          editingIndex={editingIndex}
          prefillFacility={prefillFacility}
          onDone={handleFormDone}
        />
      )}
      {activeSubtab === "res-bookings" && !isMaintenanceStaff && (
        <BookingsTab
          reservations={reservations}
          actions={reservationActions}
          isAdmin={isAdmin}
          onEdit={handleEdit}
        />
      )}
      {activeSubtab === "res-availability" && !isMaintenanceStaff && (
        <AvailabilityTab reservations={reservations} maintenance={maintenance} />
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
      {activeSubtab === "res-maintenance-analytics" && (isAdmin || isHR) && (
        <MaintenanceAnalyticsTab
          maintenance={maintenance}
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
      {activeSubtab === "res-history" && !isMaintenanceStaff && <HistoryTab reservations={reservations} />}
    </div>
  );
}
