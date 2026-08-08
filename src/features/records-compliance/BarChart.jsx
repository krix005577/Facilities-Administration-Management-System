// Mirrors the legacy renderBarChart(): one horizontal track per bar, width
// scaled to the largest value, with a value + percentage label.
export default function BarChart({ title, bars }) {
  const total = bars.reduce((sum, b) => sum + b.value, 0);
  const max = bars.reduce((m, b) => Math.max(m, b.value), 0) || 1;

  return (
    <div className="bar-chart-card">
      <div className="bar-chart-card-title">{title}</div>
      <div className="bar-chart-list">
        {bars.map((b) => {
          const pct = total > 0 ? Math.round((b.value / total) * 100) : 0;
          const widthPct = max > 0 ? Math.round((b.value / max) * 100) : 0;
          return (
            <div className="bar-chart-row" key={b.label}>
              <div className="bar-chart-label-row">
                <span className="bar-chart-label">{b.label}</span>
                <span className="bar-chart-value">
                  {b.value} <span className="bar-chart-pct">({pct}%)</span>
                </span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${widthPct}%`, background: b.color }}></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
