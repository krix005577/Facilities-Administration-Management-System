// Mirrors the legacy renderDonutChart(): a ring built from one <circle>
// per segment using stroke-dasharray/offset, plus a center label and a
// text legend with percentages.
export default function DonutChart({ segments, centerValue, centerLabel }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const cx = 60;
  const cy = 60;

  let offset = 0;

  return (
    <div className="donut-card">
      <div className="donut-card-body">
        <div className="donut-chart-wrap">
          <svg className="donut-svg" viewBox="0 0 120 120">
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="var(--border-color)" strokeWidth={14} />
            {segments.map((seg) => {
              if (!seg.value || seg.value <= 0 || total <= 0) return null;
              const fraction = seg.value / total;
              const dash = fraction * circumference;
              const gap = circumference - dash;
              const dashoffset = -offset;
              offset += dash;
              return (
                <circle
                  key={seg.label}
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={14}
                  strokeDasharray={`${dash} ${gap}`}
                  strokeDashoffset={dashoffset}
                  transform={`rotate(-90 ${cx} ${cy})`}
                />
              );
            })}
          </svg>
          <div className="donut-center">
            <div className="donut-center-value">{centerValue}</div>
            <div className="donut-center-label">{centerLabel}</div>
          </div>
        </div>
        <ul className="donut-legend">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <li className="donut-legend-item" key={seg.label}>
                <span className="donut-legend-dot" style={{ background: seg.color }}></span>
                <span className="donut-legend-text">{seg.label}</span>
                <span className="donut-legend-value">
                  {seg.value} <span className="donut-legend-pct">({pct}%)</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
