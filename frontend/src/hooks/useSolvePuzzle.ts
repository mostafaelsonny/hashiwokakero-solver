import { useCallback, useState } from "react";
import { getCandidateBridges, solve } from "../api/solver.api";
import type { Algorithm, CandidateBridge, Puzzle, SolveResult } from "../types";

export function useSolvePuzzle() {
  const [solveResult, setSolveResult] = useState<SolveResult | null>(null);
  const [candidateBridges, setCandidateBridges] = useState<CandidateBridge[]>([]);
  const [isSolving, setIsSolving] = useState(false);

  const resetSolution = useCallback(() => {
    setSolveResult(null);
    setCandidateBridges([]);
  }, []);

  const executeSolve = useCallback(async (puzzle: Puzzle, algorithm: Algorithm) => {
    if (puzzle.islands.length === 0) return;
    setIsSolving(true);
    setSolveResult(null);
    setCandidateBridges([]);

    try {
      const bridgesRes = await getCandidateBridges(puzzle);
      setCandidateBridges(bridgesRes.candidate_bridges);

      const result = await solve(puzzle, algorithm);
      setSolveResult(result);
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
  }, []);

  return {
    solveResult,
    candidateBridges,
    isSolving,
    executeSolve,
    resetSolution,
  };
}
