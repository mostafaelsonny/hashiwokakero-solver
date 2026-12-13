import React from "react";

interface MetricsGridProps {
  metrics: Record<string, number | string | number[]>;
}

export function formatMetricValue(key: string, val: number | string | number[]): string {
  if (Array.isArray(val)) {
    if (key === "best_fitness" && val.length === 3) {
      return `Deg:${val[0]} · X:${val[1]} · Sub:${val[2]}`;
    }
    return `[${val.join(", ")}]`;
  }
  if (typeof val === "number") {
    if (key.includes("ms")) {
      return `${val.toFixed(2)} ms`;
    }
    if (!Number.isInteger(val)) {
      return val.toFixed(2);
    }
    return val.toLocaleString();
  }
  return String(val);
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  const metricEntries = Object.entries(metrics).filter(
    ([key, v]) =>
      key !== "error" &&
      key !== "algorithm" &&
      (typeof v === "number" || Array.isArray(v))
  );
  if (metricEntries.length === 0) return null;

  return (
    <div className="metrics-grid">
      <div className="metrics-title">📊 Execution Metrics</div>
      <div className="metrics-entries">
        {metricEntries.map(([key, val]) => (
          <div key={key} className="metric-item">
            <span className="metric-key">{key.replace(/_/g, " ")}</span>
            <span className="metric-val">{formatMetricValue(key, val)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
