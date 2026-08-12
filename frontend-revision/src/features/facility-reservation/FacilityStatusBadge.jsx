const STATUS_META = {
  Available: { dot: "🟢", className: "facility-available" },
  Reserved: { dot: "🟡", className: "facility-reserved" },
  "Under Maintenance": { dot: "🔴", className: "facility-maintenance" },
  Unavailable: { dot: "⚫", className: "facility-unavailable" },
};

export default function FacilityStatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Available;
  return (
    <span className={`badge-status ${meta.className}`}>
      {meta.dot} {status}
    </span>
  );
}
