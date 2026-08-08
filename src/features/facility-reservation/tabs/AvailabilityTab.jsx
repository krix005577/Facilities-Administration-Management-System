import { FACILITIES } from "../constants.js";
import { facilityStatusFor, formatDisplayDate } from "../utils.js";
import { usePager } from "../usePager.js";
import Pager from "../Pager.jsx";

function AvailabilityRow({ facility, reservations, maintenance }) {
  const result = facilityStatusFor(facility, reservations, maintenance);

  if (result.status === "Maintenance") {
    return (
      <tr>
        <td>
          <strong>{facility}</strong>
        </td>
        <td>
          <span className="badge-status maintenance">Maintenance</span>
        </td>
        <td>—</td>
        <td>Until {formatDisplayDate(result.detail.date)}</td>
        <td>{formatDisplayDate(result.detail.date)} (post-maintenance)</td>
      </tr>
    );
  }

  if (result.status === "Occupied") {
    const upcoming = result.detail;
    const slot = `${upcoming.date} @ ${upcoming.time}${upcoming.endTime ? " – " + upcoming.endTime : ""}`;
    const availableAt = upcoming.endTime ? `${upcoming.date} @ ${upcoming.endTime}` : "Pending Schedule";
    return (
      <tr>
        <td>
          <strong>{facility}</strong>
        </td>
        <td>
          <span className="badge-status rejected">Occupied</span>
        </td>
        <td>{upcoming.applicant}</td>
        <td>{slot}</td>
        <td>{availableAt}</td>
      </tr>
    );
  }

  return (
    <tr>
      <td>
        <strong>{facility}</strong>
      </td>
      <td>
        <span className="badge-status approved">Available</span>
      </td>
      <td>—</td>
      <td>—</td>
      <td>Now</td>
    </tr>
  );
}

export default function AvailabilityTab({ reservations, maintenance }) {
  const { page, totalPages, start, setPage } = usePager(FACILITIES.length);
  const pageFacilities = FACILITIES.slice(start, start + 8);

  return (
    <div className="card-panel">
      <h2>Facility Status Board</h2>
      <div className="table-container">
        <table className="core-table">
          <thead>
            <tr>
              <th>Facility</th>
              <th>Availability</th>
              <th>Reserved By</th>
              <th>Date &amp; Time Slot</th>
              <th>Becomes Available</th>
            </tr>
          </thead>
          <tbody>
            {pageFacilities.map((facility) => (
              <AvailabilityRow
                key={facility}
                facility={facility}
                reservations={reservations}
                maintenance={maintenance}
              />
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={totalPages} totalItems={FACILITIES.length} onPageChange={setPage} />
    </div>
  );
}
