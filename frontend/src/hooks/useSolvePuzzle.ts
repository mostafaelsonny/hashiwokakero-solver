import { useCallback, useEffect, useState } from "react";
import { getCandidateBridges, solve } from "../api/solver.api";
import type {
  Algorithm,
  CandidateBridge,
  Puzzle,
  SolveResult,
  SolverConfig,
  TraceStep,
} from "../types";

const BASE_INTERVAL_MS = 320;

export function useSolvePuzzle() {
  const [solveResult, setSolveResult] = useState<SolveResult | null>(null);
  const [candidateBridges, setCandidateBridges] = useState<CandidateBridge[]>([]);
  const [isSolving, setIsSolving] = useState(false);

  // Playback state for watching the solving process step-by-step
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const trace: TraceStep[] = solveResult?.trace ?? [];
  const hasTrace = trace.length > 0;

  const resetSolution = useCallback(() => {
    setSolveResult(null);
    setCandidateBridges([]);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, []);

  // Playback animation timer
  useEffect(() => {
    if (!isPlaying || !hasTrace) return;
    const maxIndex = trace.length - 1;
    if (currentStepIndex >= maxIndex) {
      setIsPlaying(false);
      return;
    }

    const delay = Math.max(40, Math.round(BASE_INTERVAL_MS / playbackSpeed));
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => {
        if (prev + 1 >= maxIndex) {
          setIsPlaying(false);
          return maxIndex;
        }
        return prev + 1;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isPlaying, hasTrace, currentStepIndex, trace.length, playbackSpeed]);

  const play = useCallback(() => {
    if (!hasTrace) return;
    if (currentStepIndex >= trace.length - 1) {
      setCurrentStepIndex(0);
    }
    setIsPlaying(true);
  }, [hasTrace, currentStepIndex, trace.length]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.min(prev + 1, Math.max(0, trace.length - 1)));
  }, [trace.length]);

  const stepBack = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const seekTo = useCallback(
    (index: number) => {
      setIsPlaying(false);
      setCurrentStepIndex(Math.max(0, Math.min(index, Math.max(0, trace.length - 1))));
    },
    [trace.length]
  );

  const executeSolve = useCallback(
    async (puzzle: Puzzle, algorithm: Algorithm, config?: SolverConfig) => {
      if (puzzle.islands.length === 0) return;
      setIsSolving(true);
      setSolveResult(null);
      setCandidateBridges([]);
      setCurrentStepIndex(0);
      setIsPlaying(false);

      try {
        const bridgesRes = await getCandidateBridges(puzzle);
        setCandidateBridges(bridgesRes.candidate_bridges);

        const cleanConfig: Record<string, unknown> = {
          record_trace: config?.record_trace ?? true,
          max_trace_steps: config?.max_trace_steps ?? 250,
        };
        if (algorithm === "backtracking") {
          if (config?.max_states) cleanConfig.max_states = config.max_states;
        } else {
          if (config?.population_size) cleanConfig.population_size = config.population_size;
          if (config?.max_generations) cleanConfig.max_generations = config.max_generations;
          if (config?.seed !== undefined) cleanConfig.seed = config.seed;
        }

        const result = await solve(puzzle, algorithm, cleanConfig);
        setSolveResult(result);

        if (result.trace && result.trace.length > 1) {
          setCurrentStepIndex(0);
          setIsPlaying(true);
        } else {
          setCurrentStepIndex(0);
          setIsPlaying(false);
        }
      } catch (err: unknown) {
        const errMsg = String(err);
        const isNetworkError =
          errMsg.toLowerCase().includes("failed to fetch") ||
          errMsg.toLowerCase().includes("econnrefused") ||
          errMsg.toLowerCase().includes("networkerror");

        const errorText = isNetworkError
          ? "Backend Offline: FastAPI server is not responding at http://127.0.0.1:8000. Please start the server (uvicorn api.main:app)."
          : errMsg;

        setSolveResult({
          status: "INVALID_INPUT",
          solution: null,
          validation_report: null,
          metrics: { error: errorText },
        });
      } finally {
        setIsSolving(false);
      }
    },
    []
  );

  const activeStep = hasTrace ? trace[Math.min(currentStepIndex, trace.length - 1)] : null;
  const displayedBridgeCounts = activeStep
    ? activeStep.bridge_counts
    : solveResult?.solution?.bridge_counts ?? null;

  return {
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
  };
}
