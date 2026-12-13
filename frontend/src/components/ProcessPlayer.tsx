import React from "react";
import type { TracePhase, TraceStep } from "../types";
import "./ProcessPlayer.css";

interface ProcessPlayerProps {
  trace: TraceStep[];
  currentStepIndex: number;
  isPlaying: boolean;
  playbackSpeed: number;
  onPlay: () => void;
  onPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSeek: (index: number) => void;
  onSpeedChange: (speed: number) => void;
}

const PHASE_BADGE: Record<TracePhase, { label: string; className: string }> = {
  init: { label: "Init", className: "phase-init" },
  assign: { label: "Assign", className: "phase-assign" },
  prune_upper: { label: "Prune: Capacity", className: "phase-prune" },
  prune_lower: { label: "Prune: Lower Bound", className: "phase-prune" },
  prune_crossing: { label: "Prune: Crossing", className: "phase-prune" },
  prune_disconnected: { label: "Prune: Disconnected", className: "phase-prune" },
  backtrack: { label: "Backtrack", className: "phase-backtrack" },
  generation: { label: "Generation", className: "phase-generation" },
  local_search: { label: "Local Search", className: "phase-local-search" },
  best_attempt: { label: "Best Attempt", className: "phase-backtrack" },
  solved: { label: "Solved", className: "phase-solved" },
};

const SPEEDS = [0.5, 1, 2, 4];

export function ProcessPlayer({
  trace,
  currentStepIndex,
  isPlaying,
  playbackSpeed,
  onPlay,
  onPause,
  onStepBack,
  onStepForward,
  onSeek,
  onSpeedChange,
}: ProcessPlayerProps) {
  if (trace.length === 0) return null;

  const current = trace[Math.min(currentStepIndex, trace.length - 1)];
  const badge = PHASE_BADGE[current.phase] ?? PHASE_BADGE.init;
  const maxIndex = trace.length - 1;

  return (
    <div className="process-player">
      <div className="process-player-header">
        <div className="process-player-title">
          <span>🎬</span> Solving Process Replay
        </div>
        <span className="process-step-counter">
          Step {currentStepIndex + 1} / {trace.length}
        </span>
      </div>

      {/* Live Step Info */}
      <div className="process-step-banner">
        <span className={`phase-badge ${badge.className}`}>{badge.label}</span>
        <span className="process-step-label">{current.label}</span>
      </div>

      {/* Timeline Scrubber */}
      <input
        type="range"
        min={0}
        max={maxIndex}
        value={currentStepIndex}
        onChange={(e) => onSeek(Number(e.target.value))}
        className="process-scrubber"
        aria-label="Solving process timeline"
      />

      {/* Controls Row */}
      <div className="process-controls-row">
        <div className="process-transport">
          <button
            className="btn-player"
            onClick={() => onSeek(0)}
            disabled={currentStepIndex === 0}
            title="Jump to start"
          >
            ⏮
          </button>
          <button
            className="btn-player"
            onClick={onStepBack}
            disabled={currentStepIndex === 0}
            title="Previous step"
          >
            ◀
          </button>
          <button
            className="btn-player btn-player-main"
            onClick={isPlaying ? onPause : onPlay}
            title={isPlaying ? "Pause replay" : "Play replay"}
          >
            {isPlaying ? "⏸ Pause" : currentStepIndex >= maxIndex ? "🔁 Replay" : "▶ Play"}
          </button>
          <button
            className="btn-player"
            onClick={onStepForward}
            disabled={currentStepIndex >= maxIndex}
            title="Next step"
          >
            ▶
          </button>
          <button
            className="btn-player"
            onClick={() => onSeek(maxIndex)}
            disabled={currentStepIndex >= maxIndex}
            title="Jump to final state"
          >
            ⏭
          </button>
        </div>

        <div className="process-speed-group">
          <span className="speed-label">Speed:</span>
          {SPEEDS.map((spd) => (
            <button
              key={spd}
              className={`btn-speed ${playbackSpeed === spd ? "active" : ""}`}
              onClick={() => onSpeedChange(spd)}
            >
              {spd}×
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
