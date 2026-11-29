"""Reproducible Benchmark and Algorithm Tuning Harness (Sprint 3 - S3-02).

Benchmarks all three algorithms (Backtracking, GA, MA) across a standardized suite:
  1. P1_3x3 (Canonical small benchmark)
  2. P2_CROSSING (Unsatisfiable crossing fixture)
  3. DISCONNECTED_P1 (Unsatisfiable disconnected fixture)
  4. P3_5x5 (Medium 5x5 benchmark with 7 islands)
  5. P4_7x7 (Hard 7x7 benchmark with 10 islands)

Evaluates:
  - Exact determinism vs stochastic success rate across multiple fixed seeds.
  - Runtime (ms), explored states, backtracks, generations, evaluations.
  - Independent validation safeguard on 100% of reported solutions.
  - Systematic tuning of GA & MA hyperparameters with before/after comparisons.
"""
from __future__ import annotations

import json
import statistics
import time
from typing import Any, Dict, List, Optional

from core.algorithm_runner import run_algorithm
from core.solution_validator import validate_solution

# ---------------------------------------------------------------------------
# 1. Standard Benchmark Puzzles
# ---------------------------------------------------------------------------

BENCHMARK_PUZZLES: Dict[str, Dict[str, Any]] = {
    "P1_3x3": {
        "name": "P1_3x3",
        "description": "3x3 Canonical Reference (4 islands, unique solution [1,1,1,1])",
        "expected_solvable": True,
        "puzzle": {
            "rows": 3,
            "cols": 3,
            "islands": [
                {"id": "A", "row": 0, "col": 0, "required_bridges": 2},
                {"id": "B", "row": 0, "col": 2, "required_bridges": 2},
                {"id": "C", "row": 2, "col": 0, "required_bridges": 2},
                {"id": "D", "row": 2, "col": 2, "required_bridges": 2},
            ],
        },
    },
    "P2_CROSSING": {
        "name": "P2_CROSSING",
        "description": "3x5 Crossing Fixture (4 islands, crossing perpendicular edges, unsatisfiable)",
        "expected_solvable": False,
        "puzzle": {
            "rows": 3,
            "cols": 5,
            "islands": [
                {"id": "C", "row": 0, "col": 2, "required_bridges": 1},
                {"id": "A", "row": 1, "col": 0, "required_bridges": 1},
                {"id": "B", "row": 1, "col": 4, "required_bridges": 1},
                {"id": "D", "row": 2, "col": 2, "required_bridges": 1},
            ],
        },
    },
    "DISCONNECTED_P1": {
        "name": "DISCONNECTED_P1",
        "description": "4x6 Disconnected Islands (4 islands, degree-satisfiable but 2 components, unsatisfiable)",
        "expected_solvable": False,
        "puzzle": {
            "rows": 4,
            "cols": 6,
            "islands": [
                {"id": "A", "row": 0, "col": 0, "required_bridges": 2},
                {"id": "B", "row": 0, "col": 2, "required_bridges": 2},
                {"id": "C", "row": 3, "col": 3, "required_bridges": 2},
                {"id": "D", "row": 3, "col": 5, "required_bridges": 2},
            ],
        },
    },
    "P3_5x5": {
        "name": "P3_5x5",
        "description": "5x5 Medium Benchmark (7 islands, 8 candidate edges, mixed single/double bridges)",
        "expected_solvable": True,
        "puzzle": {
            "rows": 5,
            "cols": 5,
            "islands": [
                {"id": "A", "row": 0, "col": 0, "required_bridges": 3},
                {"id": "B", "row": 0, "col": 2, "required_bridges": 3},
                {"id": "C", "row": 0, "col": 4, "required_bridges": 2},
                {"id": "D", "row": 2, "col": 0, "required_bridges": 2},
                {"id": "E", "row": 2, "col": 2, "required_bridges": 4},
                {"id": "F", "row": 2, "col": 4, "required_bridges": 2},
                {"id": "G", "row": 4, "col": 2, "required_bridges": 2},
            ],
        },
    },
    "P4_7x7": {
        "name": "P4_7x7",
        "description": "7x7 Hard Benchmark (10 islands, 13 candidate edges, multi-cycle graph)",
        "expected_solvable": True,
        "puzzle": {
            "rows": 7,
            "cols": 7,
            "islands": [
                {"id": "I1", "row": 0, "col": 0, "required_bridges": 2},
                {"id": "I2", "row": 0, "col": 3, "required_bridges": 3},
                {"id": "I3", "row": 0, "col": 6, "required_bridges": 1},
                {"id": "I4", "row": 2, "col": 3, "required_bridges": 2},
                {"id": "I5", "row": 3, "col": 0, "required_bridges": 3},
                {"id": "I6", "row": 3, "col": 3, "required_bridges": 4},
                {"id": "I7", "row": 3, "col": 6, "required_bridges": 3},
                {"id": "I8", "row": 5, "col": 0, "required_bridges": 1},
                {"id": "I9", "row": 5, "col": 3, "required_bridges": 3},
                {"id": "I10", "row": 5, "col": 6, "required_bridges": 2},
            ],
        },
    },
}

SEEDS = [42, 101, 777, 1234, 9999]


# ---------------------------------------------------------------------------
# 2. Benchmark Execution
# ---------------------------------------------------------------------------

def run_benchmarks() -> Dict[str, Any]:
    """Execute complete benchmark suite across all puzzles and algorithms."""
    results = {}

    for p_key, p_meta in BENCHMARK_PUZZLES.items():
        puzzle = p_meta["puzzle"]
        results[p_key] = {
            "meta": p_meta,
            "backtracking": None,
            "genetic": [],
            "memetic": [],
        }

        # 1. Backtracking (Deterministic)
        bt_res = run_algorithm(puzzle, "backtracking", config={"max_states": 50_000, "timeout_ms": 5000})
        # Independent validation verification
        if bt_res["status"] == "SOLVED":
            val = validate_solution(puzzle, bt_res["solution"])
            assert val["valid"] is True, f"Backtracking solution for {p_key} failed independent validation"

        results[p_key]["backtracking"] = bt_res

        # 2. Genetic Algorithm (Stochastic over SEEDS)
        for seed in SEEDS:
            ga_cfg = {
                "population_size": 100,
                "max_generations": 100,
                "crossover_rate": 0.8,
                "elitism_count": 2,
                "seed": seed,
                "timeout_ms": 5000,
            }
            ga_res = run_algorithm(puzzle, "genetic", config=ga_cfg)
            if ga_res["status"] == "SOLVED":
                val = validate_solution(puzzle, ga_res["solution"])
                assert val["valid"] is True, f"GA solution for {p_key} (seed={seed}) failed independent validation"
            results[p_key]["genetic"].append({"seed": seed, "result": ga_res})

        # 3. Memetic Algorithm (Stochastic over SEEDS)
        for seed in SEEDS:
            ma_cfg = {
                "population_size": 100,
                "max_generations": 100,
                "crossover_rate": 0.8,
                "elitism_count": 2,
                "max_ls_steps": 10,
                "ls_individuals": 2,
                "ls_frequency": 1,
                "seed": seed,
                "timeout_ms": 5000,
            }
            ma_res = run_algorithm(puzzle, "memetic", config=ma_cfg)
            if ma_res["status"] == "SOLVED":
                val = validate_solution(puzzle, ma_res["solution"])
                assert val["valid"] is True, f"MA solution for {p_key} (seed={seed}) failed independent validation"
            results[p_key]["memetic"].append({"seed": seed, "result": ma_res})

    return results


# ---------------------------------------------------------------------------
# 3. Hyperparameter Tuning Experiments
# ---------------------------------------------------------------------------

def run_tuning_experiments() -> Dict[str, Any]:
    """Execute hyperparameter tuning for GA and MA on P3_5x5 and P4_7x7."""
    tuning_results = {
        "ga_population_tuning": [],
        "ga_crossover_tuning": [],
        "ma_local_search_depth_tuning": [],
        "ma_local_search_frequency_tuning": [],
    }

    puzzle = BENCHMARK_PUZZLES["P3_5x5"]["puzzle"]

    # --- GA Experiment 1: Population Size Tuning (P3_5x5) ---
    for pop in [20, 50, 100, 200]:
        solved_count = 0
        runtimes = []
        gens = []
        for seed in SEEDS:
            cfg = {"population_size": pop, "max_generations": 100, "crossover_rate": 0.8, "seed": seed, "timeout_ms": 5000}
            res = run_algorithm(puzzle, "genetic", config=cfg)
            runtimes.append(res["metrics"]["runtime_ms"])
            gens.append(res["metrics"].get("generations", 100))
            if res["status"] == "SOLVED":
                solved_count += 1
        tuning_results["ga_population_tuning"].append({
            "population_size": pop,
            "success_rate": solved_count / len(SEEDS),
            "avg_runtime_ms": statistics.mean(runtimes),
            "avg_generations": statistics.mean(gens),
        })

    # --- GA Experiment 2: Crossover Rate Tuning (P3_5x5, pop=100) ---
    for cx in [0.5, 0.7, 0.8, 0.95]:
        solved_count = 0
        runtimes = []
        for seed in SEEDS:
            cfg = {"population_size": 100, "max_generations": 100, "crossover_rate": cx, "seed": seed, "timeout_ms": 5000}
            res = run_algorithm(puzzle, "genetic", config=cfg)
            runtimes.append(res["metrics"]["runtime_ms"])
            if res["status"] == "SOLVED":
                solved_count += 1
        tuning_results["ga_crossover_tuning"].append({
            "crossover_rate": cx,
            "success_rate": solved_count / len(SEEDS),
            "avg_runtime_ms": statistics.mean(runtimes),
        })

    # --- MA Experiment 3: Local Search Step Depth Tuning (P3_5x5) ---
    for max_ls in [2, 5, 10, 20]:
        solved_count = 0
        runtimes = []
        improvements = []
        for seed in SEEDS:
            cfg = {
                "population_size": 100,
                "max_generations": 100,
                "crossover_rate": 0.8,
                "max_ls_steps": max_ls,
                "ls_individuals": 2,
                "ls_frequency": 1,
                "seed": seed,
                "timeout_ms": 5000,
            }
            res = run_algorithm(puzzle, "memetic", config=cfg)
            runtimes.append(res["metrics"]["runtime_ms"])
            improvements.append(res["metrics"].get("local_search_improvements", 0))
            if res["status"] == "SOLVED":
                solved_count += 1
        tuning_results["ma_local_search_depth_tuning"].append({
            "max_ls_steps": max_ls,
            "success_rate": solved_count / len(SEEDS),
            "avg_runtime_ms": statistics.mean(runtimes),
            "avg_improvements": statistics.mean(improvements),
        })

    # --- MA Experiment 4: Local Search Frequency Tuning (P3_5x5) ---
    for freq in [1, 2, 5]:
        solved_count = 0
        runtimes = []
        for seed in SEEDS:
            cfg = {
                "population_size": 100,
                "max_generations": 100,
                "crossover_rate": 0.8,
                "max_ls_steps": 10,
                "ls_individuals": 2,
                "ls_frequency": freq,
                "seed": seed,
                "timeout_ms": 5000,
            }
            res = run_algorithm(puzzle, "memetic", config=cfg)
            runtimes.append(res["metrics"]["runtime_ms"])
            if res["status"] == "SOLVED":
                solved_count += 1
        tuning_results["ma_local_search_frequency_tuning"].append({
            "ls_frequency": freq,
            "success_rate": solved_count / len(SEEDS),
            "avg_runtime_ms": statistics.mean(runtimes),
        })

    return tuning_results


if __name__ == "__main__":
    print("Running S3-02 Benchmark Suite...")
    benchmarks = run_benchmarks()
    print("Running S3-02 Tuning Experiments...")
    tuning = run_tuning_experiments()

    output = {
        "benchmarks": benchmarks,
        "tuning": tuning,
    }

    out_path = "scripts/benchmark_results.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, default=str)

    print(f"Benchmark and Tuning complete! Results saved to {out_path}")
