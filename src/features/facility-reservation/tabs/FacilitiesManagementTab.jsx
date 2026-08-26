import { useMemo, useState } from "react";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import FacilityFormModal from "../FacilityFormModal.jsx";
import FacilityDetailsModal from "../FacilityDetailsModal.jsx";
import FacilityStatusBadge from "../FacilityStatusBadge.jsx";
import { facilityDisplayStatus, facilityReservationCountThisMonth } from "../utils.js";

const STATUS_OPTIONS = ["Available", "Reserved", "Under Maintenance", "Unavailable"];
const CAPACITY_OPTIONS = [
  { label: "1 - 20", test: (c) => c !== "—" && c >= 1 && c <= 20 },
  { label: "21 - 50", test: (c) => c !== "—" && c >= 21 && c <= 50 },
  { label: "51 - 100", test: (c) => c !== "—" && c >= 51 && c <= 100 },
  { label: "100+", test: (c) => c !== "—" && c > 100 },
];

export default function FacilitiesManagementTab({ facilities, actions, reservations }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [capacityFilter, setCapacityFilter] = useState("");

  const [formModal, setFormModal] = useState(null); // { mode: "add" | "edit", facility? }
  const [viewingFacility, setViewingFacility] = useState(null);

  const categories = useMemo(
    () => [...new Set(facilities.map((f) => f.category).filter(Boolean))].sort(),
    [facilities]
  );

  const matched = useMemo(() => {
    return facilities
      .filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
      .filter((f) => !categoryFilter || f.category === categoryFilter)
      .filter((f) => !statusFilter || facilityDisplayStatus(f, reservations) === statusFilter)
      .filter((f) => {
        if (!capacityFilter) return true;
        const bucket = CAPACITY_OPTIONS.find((b) => b.label === capacityFilter);
        return bucket ? bucket.test(f.capacity) : true;
      });
  }, [facilities, search, categoryFilter, statusFilter, capacityFilter, reservations]);

  const { page, totalPages, start, setPage } = usePager(matched.length);
  const visible = matched.slice(start, start + 8);

  function handleDelete(facility) {
    if (window.confirm("Are you sure you want to delete this facility?")) {
      actions.delete(facility.id);
    }
  }

  function handleFormSubmit(fields) {
    if (formModal.mode === "edit") {
      actions.edit(formModal.facility.id, fields);
    } else {
      actions.add(fields);
    }
    setFormModal(null);
  }

  const reservationCounts = useMemo(
    () =>
      facilities
        .map((f) => ({ facility: f, count: facilityReservationCountThisMonth(f, reservations) }))
        .sort((a, b) => b.count - a.count),
    [facilities, reservations]
  );

  return (
    <div className="card-panel">
      <div className="toolbar-row" style={{ justifyContent: "space-between" }}>
        <div>
          <h2 style={{ margin: 0 }}>Manage Facilities</h2>
          <p style={{ color: "var(--text-muted)", fontSize: 12, margin: "4px 0 0" }}>
            Add new facilities or edit existing ones. Only admin and HR can manage facilities.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setFormModal({ mode: "add" })}>
          + Add Facility
        </button>
      </div>

      <div className="toolbar-row">
        <div className="search-box" style={{ width: 260 }}>
          <input
            type="text"
            placeholder="🔍 Search Facility..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="category-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select className="category-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select className="category-select" value={capacityFilter} onChange={(e) => setCapacityFilter(e.target.value)}>
          <option value="">All Capacities</option>
          {CAPACITY_OPTIONS.map((c) => (
            <option key={c.label}>{c.label}</option>
          ))}
        </select>
      </div>

      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Facility ID</th>
              <th>Facility Name</th>
              <th>Category</th>
              <th>Capacity</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                  No facilities match your search.
                </td>
              </tr>
            ) : (
              visible.map((f) => (
                <tr key={f.id}>
                  <td>
                    <strong>{f.id}</strong>
                  </td>
                  <td>
                    <strong>{f.name}</strong>
                    {f.location && (
                      <>
                        <br />
                        <small style={{ color: "var(--text-muted)" }}>{f.location}</small>
                      </>
                    )}
                  </td>
                  <td>{f.category}</td>
                  <td>{f.capacity}</td>
                  <td>
                    <FacilityStatusBadge status={facilityDisplayStatus(f, reservations)} />
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => setViewingFacility(f)}>
                      View
                    </button>{" "}
                    <button className="btn btn-secondary btn-sm" onClick={() => setFormModal({ mode: "edit", facility: f })}>
                      Edit
                    </button>{" "}
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(f)}>
                      Archive
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={totalPages} totalItems={matched.length} onPageChange={setPage} />

      {facilities.length > 0 && (
        <div
          style={{
            marginTop: 16,
            padding: "14px 16px",
            backgroundColor: "var(--surface)",
            border: "0.5px solid var(--border-color)",
            borderRadius: "var(--radius-core)",
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-main)", marginBottom: 10 }}>
            Reservation Count — This Month
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {reservationCounts.map(({ facility, count }) => (
              <div key={facility.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                <span>{facility.name}</span>
                <span style={{ color: "var(--text-muted)" }}>Reservations this month: {count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: 16,
          padding: "12px",
          backgroundColor: "rgba(76, 175, 80, 0.05)",
          border: "0.5px solid rgba(76, 175, 80, 0.2)",
          borderRadius: "4px",
          fontSize: 12,
          color: "var(--text-muted)",
        }}
      >
        <strong>Total Facilities:</strong> {facilities.length}
      </div>

      {formModal && (
        <FacilityFormModal
          mode={formModal.mode}
          facility={formModal.facility}
          onClose={() => setFormModal(null)}
          onSubmit={handleFormSubmit}
        />
      )}

      {viewingFacility && (
        <FacilityDetailsModal
          facility={viewingFacility}
          reservations={reservations}
          onClose={() => setViewingFacility(null)}
        />
      )}
    </div>
  );
}
