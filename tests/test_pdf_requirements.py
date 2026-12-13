"""Comprehensive Tests for Official PDF Project Requirements (AI310 & CS361).

Verifies:
  1. MA Operator 3: merge_subnetworks_neighbors (degree-preserving 2-opt merge + rewiring).
  2. Hill Climbing escaping isolated sub-network trap ([2, 0, 0, 2] -> [1, 1, 1, 1]).
  3. Accurate fitness evaluation accounting in Memetic Algorithm (includes LS evaluations).
  4. Search trace recording (record_trace=True) across Backtracking, GA, MA, and FastAPI /solve.
  5. Official 7x7 (24-island, 34-edge) puzzle from Page 19 of the project PDF.
"""
from __future__ import annotations

import copy
from fastapi.testclient import TestClient

from algorithms.ma.local_search import (
    evaluate_chromosome,
    hill_climb,
    merge_subnetworks_neighbors,
)
from api.main import app
from core.algorithm_runner import run_algorithm
from core.candidate_generator import generate_candidate_edges
from core.solution_validator import validate_solution
from tests.helpers import P1_EDGES, P1_PUZZLE, P2_PUZZLE

client = TestClient(app)

# Exact 7x7 classic Hashiwokakero puzzle from AI310/CS361 Project PDF (Page 19)
PDF_7X7_PUZZLE = {
    "rows": 7,
    "cols": 7,
    "islands": [
        {"id": "I1", "row": 0, "col": 0, "required_bridges": 2},
        {"id": "I2", "row": 0, "col": 1, "required_bridges": 3},
        {"id": "I3", "row": 0, "col": 3, "required_bridges": 4},
        {"id": "I4", "row": 0, "col": 5, "required_bridges": 2},
        {"id": "I5", "row": 1, "col": 6, "required_bridges": 2},
        {"id": "I6", "row": 2, "col": 0, "required_bridges": 1},
        {"id": "I7", "row": 2, "col": 1, "required_bridges": 1},
        {"id": "I8", "row": 2, "col": 4, "required_bridges": 1},
        {"id": "I9", "row": 2, "col": 5, "required_bridges": 3},
        {"id": "I10", "row": 2, "col": 6, "required_bridges": 3},
        {"id": "I11", "row": 3, "col": 0, "required_bridges": 2},
        {"id": "I12", "row": 3, "col": 3, "required_bridges": 8},
        {"id": "I13", "row": 3, "col": 5, "required_bridges": 5},
        {"id": "I14", "row": 3, "col": 6, "required_bridges": 2},
        {"id": "I15", "row": 4, "col": 0, "required_bridges": 3},
        {"id": "I16", "row": 4, "col": 2, "required_bridges": 3},
        {"id": "I17", "row": 4, "col": 6, "required_bridges": 1},
        {"id": "I18", "row": 5, "col": 2, "required_bridges": 2},
        {"id": "I19", "row": 5, "col": 5, "required_bridges": 3},
        {"id": "I20", "row": 5, "col": 6, "required_bridges": 4},
        {"id": "I21", "row": 6, "col": 0, "required_bridges": 3},
        {"id": "I22", "row": 6, "col": 3, "required_bridges": 3},
        {"id": "I23", "row": 6, "col": 4, "required_bridges": 1},
        {"id": "I24", "row": 6, "col": 6, "required_bridges": 2},
    ],
}


# ==============================================================================
# 1. Memetic Local Search: Merging Isolated Sub-networks
# ==============================================================================

class TestMergeSubnetworksOperator:
    """Verifies Operator 3 specifically targets isolated sub-networks."""

    def test_merge_operator_produces_degree_preserving_2opt_merge_on_p1(self):
        disconnected = [2, 0, 0, 2]  # A=B=C=D=2 (degree error 0), but 2 isolated components
        snap = copy.deepcopy(disconnected)
        nbs = merge_subnetworks_neighbors(disconnected, P1_PUZZLE, P1_EDGES)

        assert disconnected == snap  # never mutates input
        assert [1, 1, 1, 1] in nbs
        for nb in nbs:
            assert len(nb) == 4
            assert all(type(g) is int and g in (0, 1, 2) for g in nb)

    def test_merge_operator_returns_empty_when_already_connected(self):
        assert merge_subnetworks_neighbors([1, 1, 1, 1], P1_PUZZLE, P1_EDGES) == []

    def test_hill_climb_escapes_disconnected_local_optimum_in_one_step(self):
        """Previously [2, 0, 0, 2] trapped hill_climb at (0, 0, 1); now merges to (0, 0, 0)."""
        disconnected = [2, 0, 0, 2]
        assert evaluate_chromosome(disconnected, P1_PUZZLE, P1_EDGES) == (0, 0, 1)

        improved, stats = hill_climb(disconnected, P1_PUZZLE, P1_EDGES, max_steps=10)
        assert improved == [1, 1, 1, 1]
        assert stats["improved"] is True
        assert stats["steps"] == 1
        assert stats["final_fitness"] == [0, 0, 0]
        assert stats["evaluations"] > 1

    def test_memetic_evaluations_include_local_search_evaluations(self):
        res = run_algorithm(
            P2_PUZZLE,
            "memetic",
            config={"population_size": 20, "max_generations": 5, "seed": 42},
        )
        # Base population evaluations = 20 * (5 + 1) = 120; LS must add extra evaluations
        assert res["metrics"]["local_search_calls"] > 0
        assert res["metrics"]["evaluations"] > 120


# ==============================================================================
# 2. Search Process Trace Recording (for "watch the puzzle-solving process")
# ==============================================================================

class TestSearchTraceRecording:
    """Verifies opt-in trace generation for all three solvers and API /solve."""

    def test_trace_omitted_by_default(self):
        for algo in ("backtracking", "genetic", "memetic"):
            res = run_algorithm(P1_PUZZLE, algo, config={"seed": 42} if algo != "backtracking" else None)
            assert "trace" not in res

    def test_backtracking_trace_captures_assign_and_solved(self):
        res = run_algorithm(P1_PUZZLE, "backtracking", config={"record_trace": True})
        assert res["status"] == "SOLVED"
        trace = res["trace"]
        assert len(trace) >= 2
        assert trace[0]["phase"] == "init"
        assert trace[-1]["phase"] == "solved"
        assert trace[-1]["bridge_counts"] == res["solution"]["bridge_counts"]

    def test_backtracking_trace_captures_crossing_pruning_on_p2(self):
        res = run_algorithm(P2_PUZZLE, "backtracking", config={"record_trace": True})
        assert res["status"] == "UNSATISFIABLE"
        phases = {step["phase"] for step in res["trace"]}
        assert "prune_crossing" in phases

    def test_ga_and_ma_traces_include_fitness_history(self):
        for algo in ("genetic", "memetic"):
            res = run_algorithm(
                P2_PUZZLE,
                algo,
                config={
                    "population_size": 20,
                    "max_generations": 8,
                    "seed": 42,
                    "record_trace": True,
                },
            )
            trace = res["trace"]
            assert len(trace) >= 2
            assert all("fitness" in step and len(step["fitness"]) == 3 for step in trace)
            assert trace[-1]["phase"] == "best_attempt"

    def test_api_solve_returns_trace_when_requested(self):
        resp = client.post(
            "/solve",
            json={
                "puzzle": P1_PUZZLE,
                "algorithm": "backtracking",
                "config": {"record_trace": True, "max_trace_steps": 50},
            },
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "SOLVED"
        assert isinstance(data.get("trace"), list)
        assert len(data["trace"]) >= 2
        assert len(data["trace"]) <= 50


# ==============================================================================
# 3. Official PDF 7x7 Puzzle (24 Islands, Central 8)
# ==============================================================================

class TestOfficialPdfPuzzle:
    """Validates our engine against the exact puzzle pictured on Page 19 of the PDF."""

    def test_pdf_puzzle_has_expected_structure(self):
        assert len(PDF_7X7_PUZZLE["islands"]) == 24
        assert sum(i["required_bridges"] for i in PDF_7X7_PUZZLE["islands"]) % 2 == 0
        edges = generate_candidate_edges(PDF_7X7_PUZZLE["islands"])
        assert len(edges) == 34

    def test_backtracking_solves_pdf_7x7_puzzle_with_trace(self):
        res = run_algorithm(PDF_7X7_PUZZLE, "backtracking", config={"record_trace": True})
        assert res["status"] == "SOLVED"
        assert res["validation_report"]["valid"] is True
        assert res["validation_report"]["connected_components"] == 1
        assert res["validation_report"]["crossings"] == []
        assert res["validation_report"]["degree_violations"] == []
        assert validate_solution(PDF_7X7_PUZZLE, res["solution"])["valid"] is True
        assert res["trace"][-1]["phase"] == "solved"

    def test_ma_records_local_search_improvements_and_trace_on_pdf_puzzle(self):
        res = run_algorithm(
            PDF_7X7_PUZZLE,
            "memetic",
            config={
                "population_size": 30,
                "max_generations": 10,
                "seed": 42,
                "record_trace": True,
            },
        )
        assert res["status"] in {"SOLVED", "NO_VALID_SOLUTION_FOUND"}
        assert res["metrics"]["local_search_calls"] > 0
        assert res["metrics"]["local_search_improvements"] > 0
        assert len(res["trace"]) >= 2
        phases = {step["phase"] for step in res["trace"]}
        assert "local_search" in phases or "solved" in phases
