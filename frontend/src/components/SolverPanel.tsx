import React from "react";
import type { Algorithm, SolveResult, TraceStep } from "../types";
import { ConvergenceChart } from "./ConvergenceChart";
import { MetricsGrid } from "./MetricsGrid";
import { ProcessPlayer } from "./ProcessPlayer";
import { StatusBanner } from "./StatusBanner";

interface SolverPanelProps {
  algorithm: Algorithm;
  isSolving: boolean;
  hasIslands: boolean;
  solveResult: SolveResult | null;
  trace: TraceStep[];
  currentStepIndex: number;
  isPlaying: boolean;
  playbackSpeed: number;
  onSolve: () => void;
  onPlay: () => void;
  onPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSeek: (index: number) => void;
  onSpeedChange: (speed: number) => void;
}

export function SolverPanel({
  algorithm,
  isSolving,
  hasIslands,
  solveResult,
  trace,
  currentStepIndex,
  isPlaying,
  playbackSpeed,
  onSolve,
  onPlay,
  onPause,
  onStepBack,
  onStepForward,
  onSeek,
  onSpeedChange,
}: SolverPanelProps) {
  return (
    <section className="solver-panel">
      <div className="test-panel-header">
        <h3 className="test-panel-title">
          <span>🤖</span> Solve Puzzle
        </h3>
        <span className="test-panel-sub">
          Algorithm: <strong>{algorithm}</strong>
        </span>
      </div>

      <button
        className="btn-solve"
        onClick={onSolve}
        disabled={isSolving || !hasIslands}
      >
        {isSolving ? (
          <><span>⏳</span> Solving…</>
        ) : (
          <><span>🚀</span> Solve with {algorithm.charAt(0).toUpperCase() + algorithm.slice(1)}</>
        )}
      </button>

      {solveResult && <StatusBanner solveResult={solveResult} />}

      {trace.length > 0 && (
        <ProcessPlayer
          trace={trace}
          currentStepIndex={currentStepIndex}
          isPlaying={isPlaying}
          playbackSpeed={playbackSpeed}
          onPlay={onPlay}
          onPause={onPause}
          onStepBack={onStepBack}
          onStepForward={onStepForward}
          onSeek={onSeek}
          onSpeedChange={onSpeedChange}
        />
      )}

      {trace.length > 1 && (
        <ConvergenceChart trace={trace} currentStepIndex={currentStepIndex} />
      )}

      {solveResult?.metrics && <MetricsGrid metrics={solveResult.metrics} />}

      {solveResult && (
        <details className="result-details">
          <summary className="result-details-summary">🔍 Raw API Response</summary>
          <pre className="result-content">
            {JSON.stringify(
              { ...solveResult, trace: solveResult.trace ? `[${solveResult.trace.length} steps]` : undefined },
              null,
              2
            )}
          </pre>
        </details>
      )}
    </section>
  );
}
