import React from "react";
import { JsonPreview } from "../../components/JsonPreview";
import { PuzzleGrid } from "../../components/PuzzleGrid/PuzzleGrid";
import { SolverPanel } from "../../components/SolverPanel";
import { BackendDebugPanel } from "../../devtools/BackendDebugPanel";
import type { Algorithm, CandidateBridge, Puzzle, SolveResult, TraceStep } from "../../types";

interface SolverWorkspaceProps {
  puzzle: Puzzle;
  algorithm: Algorithm;
  candidateBridges: CandidateBridge[];
  solveResult: SolveResult | null;
  displayedBridgeCounts: Record<string, 0 | 1 | 2> | null;
  trace: TraceStep[];
  activeStep: TraceStep | null;
  currentStepIndex: number;
  isPlaying: boolean;
  playbackSpeed: number;
  isSolving: boolean;
  onCellClick: (row: number, col: number) => void;
  onIslandRightClick: (id: string) => void;
  onIslandCycleValue: (id: string) => void;
  onSolve: () => void;
  onPlay: () => void;
  onPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSeek: (index: number) => void;
  onSpeedChange: (speed: number) => void;
}

export function SolverWorkspace({
  puzzle,
  algorithm,
  candidateBridges,
  solveResult,
  displayedBridgeCounts,
  trace,
  activeStep,
  currentStepIndex,
  isPlaying,
  playbackSpeed,
  isSolving,
  onCellClick,
  onIslandRightClick,
  onIslandCycleValue,
  onSolve,
  onPlay,
  onPause,
  onStepBack,
  onStepForward,
  onSeek,
  onSpeedChange,
}: SolverWorkspaceProps) {
  const { rows, cols, islands } = puzzle;

  return (
    <main className="app-main">
      <PuzzleGrid
        rows={rows}
        cols={cols}
        islands={islands}
        candidateBridges={candidateBridges}
        solvedBridgeCounts={displayedBridgeCounts}
        activeEdgeId={activeStep?.active_edge_id ?? null}
        activePhase={activeStep?.phase ?? null}
        onCellClick={onCellClick}
        onIslandRightClick={onIslandRightClick}
        onIslandCycleValue={onIslandCycleValue}
      />

      <p className="hint-text">
        {islands.length === 0
          ? "👉 Click any square on the board or load a preset (P1 / P2 / P3 / PDF 7×7) to begin."
          : `✓ ${islands.length} island${islands.length !== 1 ? "s" : ""} placed. Click to cycle bridge counts (1-8), right-click to remove.`}
      </p>

      <SolverPanel
        algorithm={algorithm}
        isSolving={isSolving}
        hasIslands={islands.length > 0}
        solveResult={solveResult}
        trace={trace}
        currentStepIndex={currentStepIndex}
        isPlaying={isPlaying}
        playbackSpeed={playbackSpeed}
        onSolve={onSolve}
        onPlay={onPlay}
        onPause={onPause}
        onStepBack={onStepBack}
        onStepForward={onStepForward}
        onSeek={onSeek}
        onSpeedChange={onSpeedChange}
      />

      {import.meta.env.DEV && <BackendDebugPanel puzzle={puzzle} />}

      <JsonPreview puzzle={puzzle} />
    </main>
  );
}
