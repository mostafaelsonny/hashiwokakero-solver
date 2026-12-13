import React from "react";
import { AlgorithmSelector } from "../../components/AlgorithmSelector";
import { PresetSelector } from "../../components/PresetSelector";
import { PuzzleSettings } from "../../components/PuzzleSettings";
import { QuickGuide } from "../../components/QuickGuide";
import type { Algorithm, Puzzle, SolverConfig } from "../../types";

interface SolverSidebarProps {
  rows: number;
  cols: number;
  algorithm: Algorithm;
  solverConfig: SolverConfig;
  onRowsChange: (rows: number) => void;
  onColsChange: (cols: number) => void;
  onAlgorithmChange: (alg: Algorithm) => void;
  onConfigChange: (cfg: SolverConfig) => void;
  onNewGrid: () => void;
  onSelectPreset: (preset: Puzzle) => void;
}

export function SolverSidebar({
  rows,
  cols,
  algorithm,
  solverConfig,
  onRowsChange,
  onColsChange,
  onAlgorithmChange,
  onConfigChange,
  onNewGrid,
  onSelectPreset,
}: SolverSidebarProps) {
  return (
    <aside className="app-sidebar">
      <PresetSelector onSelectPreset={onSelectPreset} />

      <PuzzleSettings
        rows={rows}
        cols={cols}
        onRowsChange={onRowsChange}
        onColsChange={onColsChange}
        onNewGrid={onNewGrid}
      />

      <AlgorithmSelector
        algorithm={algorithm}
        solverConfig={solverConfig}
        onAlgorithmChange={onAlgorithmChange}
        onConfigChange={onConfigChange}
      />

      <QuickGuide />
    </aside>
  );
}
