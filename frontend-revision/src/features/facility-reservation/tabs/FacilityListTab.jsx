import { useMemo, useState } from "react";
import { FACILITY_INFO } from "../constants.js";
import { facilityStatusFor } from "../utils.js";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";
import FacilityDetailsModal from "../FacilityDetailsModal.jsx";

export default function FacilityListTab({ reservations, maintenance, isAdmin, onReserve }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedFacility, setSelectedFacility] = useState(null); // For modal

  const matched = useMemo(() => {
    return FACILITY_INFO.filter((f) => f.name.toLowerCase().includes(search.toLowerCase())).filter((f) => {
      if (!statusFilter) return true;
      return facilityStatusFor(f.name, reservations, maintenance).status === statusFilter;
    });
  }, [search, statusFilter, reservations, maintenance]);

  const { page, totalPages, start, setPage } = usePager(matched.length);
  const visibleItems = matched.slice(start, start + 8);

  return (
    <>
      <div className="card-panel">
        <div className="toolbar-row">
          <div className="search-box" style={{ width: 260 }}>
            <input
              type="text"
              placeholder="Search facility name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="category-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option>Available</option>
            <option>Occupied</option>
            <option>Maintenance</option>
          </select>
        </div>
        <div className="table-container">
          <table className="core-table">
            <thead>
              <tr>
                <th>Facility</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((f) => {
                const result = facilityStatusFor(f.name, reservations, maintenance);
                const badgeClass =
                  result.status === "Available"
                    ? "approved"
                    : result.status === "Maintenance"
                    ? "maintenance"
                    : "rejected";
                return (
                  <tr key={f.name} style={{ cursor: "pointer" }}>
                    <td
                      onClick={() => setSelectedFacility(f)}
                      style={{
                        cursor: "pointer",
                        color: "var(--primary-color)",
                        fontWeight: 500,
                        textDecoration: "none",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.textDecoration = "underline";
                        e.currentTarget.style.color = "var(--primary-dark)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.textDecoration = "none";
                        e.currentTarget.style.color = "var(--primary-color)";
                      }}
                    >
                      <strong>{f.name}</strong>
                    </td>
                    <td>{f.capacity}</td>
                    <td>
                      <span className={`badge-status ${badgeClass}`}>{result.status}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          className={`btn ${
                            result.status === "Available" ? "btn-primary" : "btn-secondary"
                          } btn-sm`}
                          onClick={() => result.status === "Available" ? onReserve(f.name) : setSelectedFacility(f)}
                        >
                          {result.status === "Available" ? "Reserve" : "View"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pager page={page} totalPages={totalPages} totalItems={matched.length} onPageChange={setPage} />
      </div>

      {/* Modal for facility details */}
      {selectedFacility && (
        <FacilityDetailsModal
          facility={selectedFacility}
          reservations={reservations}
          maintenance={maintenance}
          onClose={() => setSelectedFacility(null)}
        />
      )}
    </>
  );
}
