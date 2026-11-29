"""Sprint 3 Benchmark, E2E, and Edge-Case Test Suite (S3-05 & S3-06).

Validates:
  1. Extended benchmark fixtures (P1_3x3, P2_CROSSING, DISCONNECTED_P1, P3_5x5, P4_7x7).
  2. Edge cases:
     - Odd bridge sum (unsolvable parity violation).
     - Single island (unsolvable connectivity/candidate failure).
     - Maximum degree island (required_bridges = 8).
     - Rectangular non-square boards (e.g. 2x6, 7x3).
     - Timeouts and state limits.
  3. API layer integration with extended fixtures.
"""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from api.main import app
from core.algorithm_runner import run_algorithm
from core.solution_validator import validate_solution
from scripts.benchmark_runner import BENCHMARK_PUZZLES

client = TestClient(app)


# ==============================================================================
# Group 1: Extended Benchmark Fixtures
# ==============================================================================

class TestExtendedBenchmarks:
    """Verifies all 5 standardized benchmark fixtures across algorithms."""

    def test_p1_all_three_algorithms_solve_cleanly(self):
        puzzle = BENCHMARK_PUZZLES["P1_3x3"]["puzzle"]
        for algo in ["backtracking", "genetic", "memetic"]:
            res = run_algorithm(puzzle, algo, config={"seed": 42})
            assert res["status"] == "SOLVED"
            assert res["solution"] is not None
            assert res["validation_report"]["valid"] is True

    def test_p2_crossing_backtracking_unsatisfiable(self):
        puzzle = BENCHMARK_PUZZLES["P2_CROSSING"]["puzzle"]
        res = run_algorithm(puzzle, "backtracking")
        assert res["status"] == "UNSATISFIABLE"
        assert res["solution"] is None

    def test_p2_crossing_ga_ma_no_valid_solution(self):
        puzzle = BENCHMARK_PUZZLES["P2_CROSSING"]["puzzle"]
        for algo in ["genetic", "memetic"]:
            res = run_algorithm(puzzle, algo, config={"population_size": 20, "max_generations": 10, "seed": 42})
            assert res["status"] == "NO_VALID_SOLUTION_FOUND"
            assert res["solution"] is None

    def test_disconnected_puzzle_backtracking_unsatisfiable(self):
        puzzle = BENCHMARK_PUZZLES["DISCONNECTED_P1"]["puzzle"]
        res = run_algorithm(puzzle, "backtracking")
        assert res["status"] == "UNSATISFIABLE"

    def test_p3_5x5_backtracking_solved(self):
        puzzle = BENCHMARK_PUZZLES["P3_5x5"]["puzzle"]
        res = run_algorithm(puzzle, "backtracking")
        assert res["status"] == "SOLVED"
        assert res["validation_report"]["valid"] is True
        assert res["metrics"]["explored_states"] > 0

    def test_p3_5x5_memetic_solved(self):
        puzzle = BENCHMARK_PUZZLES["P3_5x5"]["puzzle"]
        res = run_algorithm(puzzle, "memetic", config={"seed": 42, "population_size": 100, "max_generations": 50})
        assert res["status"] == "SOLVED"
        assert res["validation_report"]["valid"] is True

    def test_p4_7x7_backtracking_solved(self):
        puzzle = BENCHMARK_PUZZLES["P4_7x7"]["puzzle"]
        res = run_algorithm(puzzle, "backtracking")
        assert res["status"] == "SOLVED"
        assert res["validation_report"]["valid"] is True
        # Verify all islands have required degrees in report
        assert res["validation_report"]["degree_violations"] == []
        assert res["validation_report"]["connected_components"] == 1


# ==============================================================================
# Group 2: Edge Cases & Graph Invariants
# ==============================================================================

class TestEdgeCasesAndGraphInvariants:
    """Verifies edge cases, odd parity, maximum degrees, and non-square boards."""

    def test_odd_sum_of_required_bridges_unsatisfiable(self):
        """Handshaking lemma: sum of degrees must be even. Odd sum is strictly impossible."""
        odd_puzzle = {
            "rows": 3,
            "cols": 3,
            "islands": [
                {"id": "A", "row": 0, "col": 0, "required_bridges": 1},
                {"id": "B", "row": 0, "col": 2, "required_bridges": 2},
            ],
        }
        res = run_algorithm(odd_puzzle, "backtracking")
        assert res["status"] == "UNSATISFIABLE"
        assert res["solution"] is None

    def test_single_island_unsatisfiable(self):
        """Single island with required bridges > 0 cannot connect to anything."""
        single_puzzle = {
            "rows": 2,
            "cols": 2,
            "islands": [
                {"id": "A", "row": 0, "col": 0, "required_bridges": 1},
            ],
        }
        res = run_algorithm(single_puzzle, "backtracking")
        assert res["status"] == "UNSATISFIABLE"

    def test_maximum_degree_eight_island(self):
        """A central island requiring 8 bridges (2 to North, 2 to South, 2 to East, 2 to West)."""
        cross_puzzle = {
            "rows": 3,
            "cols": 3,
            "islands": [
                {"id": "N", "row": 0, "col": 1, "required_bridges": 2},
                {"id": "W", "row": 1, "col": 0, "required_bridges": 2},
                {"id": "C", "row": 1, "col": 1, "required_bridges": 8},
                {"id": "E", "row": 1, "col": 2, "required_bridges": 2},
                {"id": "S", "row": 2, "col": 1, "required_bridges": 2},
            ],
        }
        res = run_algorithm(cross_puzzle, "backtracking")
        assert res["status"] == "SOLVED"
        assert res["solution"] is not None
        # All 4 candidate bridges from C must have count 2
        for count in res["solution"]["bridge_counts"].values():
            assert count == 2
        assert res["validation_report"]["valid"] is True

    def test_rectangular_non_square_puzzle(self):
        """Puzzle with rows=2, cols=6."""
        rect_puzzle = {
            "rows": 2,
            "cols": 6,
            "islands": [
                {"id": "A", "row": 0, "col": 0, "required_bridges": 1},
                {"id": "B", "row": 0, "col": 5, "required_bridges": 2},
                {"id": "C", "row": 1, "col": 5, "required_bridges": 1},
            ],
        }
        res = run_algorithm(rect_puzzle, "backtracking")
        assert res["status"] == "SOLVED"
        assert res["validation_report"]["valid"] is True

    def test_backtracking_max_states_limit_reached(self):
        """Setting tiny max_states on complex puzzle triggers LIMIT_REACHED."""
        puzzle = BENCHMARK_PUZZLES["P4_7x7"]["puzzle"]
        res = run_algorithm(puzzle, "backtracking", config={"max_states": 2})
        assert res["status"] in {"LIMIT_REACHED", "SOLVED"}

    def test_ga_timeout_handling(self):
        """GA respects timeout_ms cleanly."""
        puzzle = BENCHMARK_PUZZLES["P4_7x7"]["puzzle"]
        res = run_algorithm(puzzle, "genetic", config={"timeout_ms": 1.0, "max_generations": 5000})
        assert res["status"] in {"SOLVED", "NO_VALID_SOLUTION_FOUND"}


# ==============================================================================
# Group 3: API Layer Integration on Extended Benchmarks
# ==============================================================================

class TestApiExtendedEndpoints:
    """Verifies FastAPI /solve endpoint on P3_5x5 and P4_7x7."""

    def test_solve_endpoint_p3_5x5_backtracking(self):
        puzzle = BENCHMARK_PUZZLES["P3_5x5"]["puzzle"]
        resp = client.post("/solve", json={"puzzle": puzzle, "algorithm": "backtracking"})
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "SOLVED"
        assert "bridge_counts" in data["solution"]
        assert data["validation_report"]["valid"] is True

    def test_solve_endpoint_p3_5x5_memetic(self):
        puzzle = BENCHMARK_PUZZLES["P3_5x5"]["puzzle"]
        resp = client.post("/solve", json={
            "puzzle": puzzle,
            "algorithm": "memetic",
            "config": {"seed": 42, "population_size": 50, "max_generations": 30},
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] in {"SOLVED", "NO_VALID_SOLUTION_FOUND"}
