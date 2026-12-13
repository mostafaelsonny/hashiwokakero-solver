import React from "react";
import type { TraceStep } from "../types";
import "./ConvergenceChart.css";

interface ConvergenceChartProps {
  trace: TraceStep[];
  currentStepIndex: number;
}

const CHART_WIDTH = 520;
const CHART_HEIGHT = 135;
const PAD_L = 34;
const PAD_R = 14;
const PAD_T = 14;
const PAD_B = 24;

export function ConvergenceChart({ trace, currentStepIndex }: ConvergenceChartProps) {
  const fitnessSteps = trace
    .map((t, idx) => ({ idx, fit: t.fitness }))
    .filter((item): item is { idx: number; fit: [number, number, number] } => Array.isArray(item.fit));

  if (fitnessSteps.length < 2) return null;

  const plotW = CHART_WIDTH - PAD_L - PAD_R;
  const plotH = CHART_HEIGHT - PAD_T - PAD_B;
  const maxVal = Math.max(
    1,
    ...fitnessSteps.flatMap((s) => s.fit)
  );
  const maxIdx = Math.max(1, trace.length - 1);

  const toX = (idx: number) => PAD_L + (idx / maxIdx) * plotW;
  const toY = (val: number) => PAD_T + plotH - (val / maxVal) * plotH;

  const buildPolyline = (metricIdx: 0 | 1 | 2) =>
    fitnessSteps.map((s) => `${toX(s.idx).toFixed(1)},${toY(s.fit[metricIdx]).toFixed(1)}`).join(" ");

  const cursorX = toX(Math.min(currentStepIndex, maxIdx));

  return (
    <div className="convergence-card">
      <div className="convergence-header">
        <span className="convergence-title">📈 Fitness Convergence (Lower = Better)</span>
        <div className="convergence-legend">
          <span className="legend-item legend-deg">● Degree Error</span>
          <span className="legend-item legend-cross">● Crossings</span>
          <span className="legend-item legend-sub">● Sub-networks</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="convergence-svg"
        role="img"
        aria-label="Evolutionary fitness convergence chart"
      >
        {/* Horizontal guide lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = PAD_T + plotH * (1 - ratio);
          const labelVal = Math.round(maxVal * ratio);
          return (
            <g key={ratio}>
              <line x1={PAD_L} y1={y} x2={CHART_WIDTH - PAD_R} y2={y} className="chart-grid-line" />
              <text x={PAD_L - 6} y={y + 3} className="chart-axis-text" textAnchor="end">
                {labelVal}
              </text>
            </g>
          );
        })}

        {/* Lines */}
        <polyline points={buildPolyline(0)} className="chart-line line-deg" />
        <polyline points={buildPolyline(1)} className="chart-line line-cross" />
        <polyline points={buildPolyline(2)} className="chart-line line-sub" />

        {/* Current step marker */}
        <line
          x1={cursorX}
          y1={PAD_T}
          x2={cursorX}
          y2={PAD_T + plotH}
          className="chart-cursor"
        />
      </svg>
    </div>
  );
}
