import React, { useCallback, useState } from "react";
import { useBackendHealth } from "../../hooks/useBackendHealth";
import { usePuzzleEditor } from "../../hooks/usePuzzleEditor";
import { useSolvePuzzle } from "../../hooks/useSolvePuzzle";
import type { Algorithm, Puzzle, SolverConfig } from "../../types";
import { SolverHeader } from "./SolverHeader";
import { SolverSidebar } from "./SolverSidebar";
import { SolverWorkspace } from "./SolverWorkspace";
import "./SolverPage.css";

export function SolverPage() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("backtracking");
  const [solverConfig, setSolverConfig] = useState<SolverConfig>({
    record_trace: true,
    max_trace_steps: 250,
    max_states: 100000,
    population_size: 100,
    max_generations: 100,
  });

  const {
    rows,
    cols,
    islands,
    puzzle,
    addIsland,
    removeIsland,
    cycleIslandValue,
    changeRows,
    changeCols,
    resetPuzzle,
    loadPreset,
  } = usePuzzleEditor();

  const {
    solveResult,
    candidateBridges,
    isSolving,
    trace,
    currentStepIndex,
    isPlaying,
    playbackSpeed,
    activeStep,
    displayedBridgeCounts,
    executeSolve,
    resetSolution,
    play,
    pause,
    stepForward,
    stepBack,
    seekTo,
    setPlaybackSpeed,
  } = useSolvePuzzle();

  const { isConnected, statusText, checkConnection } = useBackendHealth();

  // Coordinate between puzzle-editor and solver so neither depends on the other
  const handleCellClick = useCallback(
    (row: number, col: number) => {
      addIsland(row, col);
      resetSolution();
    },
    [addIsland, resetSolution]
  );

  const handleIslandCycleValue = useCallback(
    (id: string) => {
      cycleIslandValue(id);
      resetSolution();
    },
    [cycleIslandValue, resetSolution]
  );

  const handleIslandRightClick = useCallback(
    (id: string) => {
      removeIsland(id);
      resetSolution();
    },
    [removeIsland, resetSolution]
  );

  const handleRowsChange = useCallback(
    (newRows: number) => {
      changeRows(newRows);
      resetSolution();
    },
    [changeRows, resetSolution]
  );

  const handleColsChange = useCallback(
    (newCols: number) => {
      changeCols(newCols);
      resetSolution();
    },
    [changeCols, resetSolution]
  );

  const handleNewGrid = useCallback(() => {
    resetPuzzle();
    resetSolution();
  }, [resetPuzzle, resetSolution]);

  const handleSelectPreset = useCallback(
    (preset: Puzzle) => {
      loadPreset(preset);
      resetSolution();
    },
    [loadPreset, resetSolution]
  );

  const handleSolve = useCallback(() => {
    executeSolve(puzzle, algorithm, solverConfig);
  }, [executeSolve, puzzle, algorithm, solverConfig]);

  return (
    <div className="app-root">
      <SolverHeader
        rows={rows}
        cols={cols}
        islandCount={islands.length}
        isConnected={isConnected}
        statusText={statusText}
        onCheckConnection={checkConnection}
      />

      <div className="app-body">
        <SolverSidebar
          rows={rows}
          cols={cols}
          algorithm={algorithm}
          solverConfig={solverConfig}
          onRowsChange={handleRowsChange}
          onColsChange={handleColsChange}
          onAlgorithmChange={setAlgorithm}
          onConfigChange={setSolverConfig}
          onNewGrid={handleNewGrid}
          onSelectPreset={handleSelectPreset}
        />

        <SolverWorkspace
          puzzle={puzzle}
          algorithm={algorithm}
          candidateBridges={candidateBridges}
          solveResult={solveResult}
          displayedBridgeCounts={displayedBridgeCounts}
          trace={trace}
          activeStep={activeStep}
          currentStepIndex={currentStepIndex}
          isPlaying={isPlaying}
          playbackSpeed={playbackSpeed}
          isSolving={isSolving}
          onCellClick={handleCellClick}
          onIslandRightClick={handleIslandRightClick}
          onIslandCycleValue={handleIslandCycleValue}
          onSolve={handleSolve}
          onPlay={play}
          onPause={pause}
          onStepBack={stepBack}
          onStepForward={stepForward}
          onSeek={seekTo}
          onSpeedChange={setPlaybackSpeed}
        />
      </div>
    </div>
  );
}
