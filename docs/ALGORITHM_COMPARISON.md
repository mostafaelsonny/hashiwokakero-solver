# Algorithm Comparison & Empirical Evaluation

**Project:** Hashiwokakero (Bridges) Solver — AI310 / CS361  
**Sprint:** Sprint 3 — Algorithm Tuning & Evaluation (S3-02)  
**Author:** Mostafa Elsonny (M1 — Project Manager & Tech Lead)  
**Evaluation Date:** 2026-11-29  
**Dataset & Harness:** `scripts/benchmark_runner.py` / `scripts/benchmark_results.json`  

---

## 1. Executive Summary

This document presents a comprehensive, empirical evaluation comparing all three solving algorithms implemented in the Hashiwokakero Solver:
1. **Backtracking (Exact DFS with Constraint Pruning)** — M3 Ebrahim
2. **Genetic Algorithm (GA - Evolutionary Search)** — M4 Rovan
3. **Memetic Algorithm (MA - GA + Hill Climbing Local Search)** — M5 Febronia

All algorithms were evaluated through the **Unified Algorithm Runner (`core/algorithm_runner.py`)** with **100% independent validation enforcement** via `core.solution_validator.validate_solution`.

### Key Findings
* **Correctness & Soundness:** 100% of reported solutions across all algorithms passed independent validation with zero violations (0 degree violations, 0 crossing violations, 1 connected component).
* **Unsatisfiability Detection:** Backtracking uniquely proves unsatisfiability deterministically in **< 0.1 ms**, whereas stochastic algorithms (GA/MA) exhaust their generation budget and report `NO_VALID_SOLUTION_FOUND` without misrepresenting bounded failure as proof of impossibility.
* **Heuristic Superiority of MA over GA:** On medium and hard puzzles, the Memetic Algorithm demonstrated clear superiority over pure GA:
  - On the **5×5 benchmark (P3)**, MA converged **2.25× faster** than GA (5.50 ms vs 12.37 ms).
  - On the **7×7 hard benchmark (P4)**, MA achieved an **80% success rate** within 100 generations compared to only **40% for pure GA**.

---

## 2. Benchmark Suite Specification

To avoid bias and ensure meaningful performance claims, five standardized benchmark fixtures were frozen:

| Benchmark Fixture | Dimensions | Islands | Candidate Edges | Theoretical Solvability | Challenge Description |
|---|---|---|---|---|---|
| **P1_3x3** | 3×3 | 4 | 4 | **Solvable** (Unique) | Canonical baseline fixture; tests fast initial convergence. |
| **P2_CROSSING** | 3×5 | 4 | 2 | **Unsatisfiable** | Perpendicular edges intersecting strictly; tests crossing detection and branch pruning. |
| **DISCONNECTED_P1** | 4×6 | 4 | 2 | **Unsatisfiable** | Degree requirements satisfied, but forms 2 isolated components; tests global connectivity pruning. |
| **P3_5x5** | 5×5 | 7 | 8 | **Solvable** (Unique) | Multi-degree islands requiring mixture of 0, 1, and 2 bridge counts. |
| **P4_7x7** | 7×7 | 10 | 13 | **Solvable** | Complex cyclic graph with multiple alternate paths and tight degree bounds. |

---

## 3. Standardized Execution Budgets

To ensure strict fairness, comparable limits were enforced:
* **Seeds:** Fixed reproducible seeds `[42, 101, 777, 1234, 9999]` for all stochastic runs.
* **Backtracking Budget:** `max_states = 50,000`, `timeout_ms = 5,000 ms`, Value Order: `[1, 2, 0]`.
* **GA Budget:** `population_size = 100`, `max_generations = 100`, `crossover_rate = 0.8`, `elitism_count = 2`, `timeout_ms = 5,000 ms`.
* **MA Budget:** Same evolutionary baseline as GA + `max_ls_steps = 10`, `ls_individuals = 2` (top 2%), `ls_frequency = 1` generation.

---

## 4. Empirical Performance Results

The following table summarizes the benchmark runs across all five fixtures:

| Benchmark Fixture | Metric | Backtracking (M3) | Genetic Algorithm (M4) | Memetic Algorithm (M5) |
|---|---|---|---|---|
| **P1_3x3** (Small) | **Status** | `SOLVED` | `SOLVED` | `SOLVED` |
| | **Success Rate** | 100% (Deterministic) | 100% (5/5 seeds) | 100% (5/5 seeds) |
| | **Avg Runtime** | **0.09 ms** | 1.05 ms | 0.84 ms |
| | **Search Effort** | 5 states, 0 backtracks | 1 generation | 1 generation |
| **P2_CROSSING** (Crossing) | **Status** | `UNSATISFIABLE` | `NO_VALID_SOLUTION_FOUND` | `NO_VALID_SOLUTION_FOUND` |
| | **Success Rate** | 100% (Exact Proof) | 0% (Bounded search) | 0% (Bounded search) |
| | **Avg Runtime** | **0.04 ms** | 123.61 ms (budget cap) | 135.85 ms (budget cap) |
| | **Search Effort** | 2 states, 6 backtracks | 100 generations | 100 generations |
| **DISCONNECTED_P1** (Split) | **Status** | `UNSATISFIABLE` | `NO_VALID_SOLUTION_FOUND` | `NO_VALID_SOLUTION_FOUND` |
| | **Success Rate** | 100% (Exact Proof) | 0% (Bounded search) | 0% (Bounded search) |
| | **Avg Runtime** | **0.06 ms** | 120.59 ms (budget cap) | 130.70 ms (budget cap) |
| | **Search Effort** | 3 states, 6 backtracks | 100 generations | 100 generations |
| **P3_5x5** (Medium) | **Status** | `SOLVED` | `SOLVED` | `SOLVED` |
| | **Success Rate** | 100% (Deterministic) | 100% (5/5 seeds) | 100% (5/5 seeds) |
| | **Avg Runtime** | **0.12 ms** | 12.37 ms | **5.50 ms** (2.25× faster) |
| | **Search Effort** | 9 states, 4 backtracks | 6.6 avg generations | 2.4 avg generations |
| **P4_7x7** (Hard) | **Status** | `SOLVED` | `SOLVED` / `NO_VALID_...` | `SOLVED` / `NO_VALID_...` |
| | **Success Rate** | **100%** (Deterministic) | 40% (2/5 seeds) | **80%** (4/5 seeds) |
| | **Avg Runtime** | **0.29 ms** | 158.07 ms | **138.21 ms** |
| | **Search Effort** | 34 states, 68 backtracks | 100 gen (when stalled) | Converges in ~38 gen |
| **PDF_7x7** (Official 24-island, 34-edge) | **Status** | `SOLVED` | `NO_VALID_SOLUTION_FOUND` (100 gen) | `NO_VALID_SOLUTION_FOUND` (100 gen) |
| | **Best Fitness** | **(0, 0, 0)** | `(2, 1, 1)` | **`(2, 0, 0)`** (0 crossings, 1 component) |
| | **Runtime (seed=42)** | **0.86 ms** | 379.47 ms | 943.53 ms |
| | **Search Effort** | 49 states, 73 backtracks | 10,100 evals | 27,190 evals (202 LS calls, 18 LS impr.) |

> **Note on MA Sub-network Merging (`merge_subnetworks_neighbors`):** With Operator 3 added to `algorithms/ma/local_search.py`, Hill Climbing escapes degree-balanced disconnected local optima such as `[2, 0, 0, 2]` on P1 (`fitness=(0, 0, 1)`) in **1 step** via a degree-preserving 2-opt sub-network merge (`-> [1, 1, 1, 1]`, `fitness=(0, 0, 0)`), and eliminates both crossings and isolated sub-networks on the 24-island PDF puzzle (`best_fitness=(2, 0, 0)` vs GA's `(2, 1, 1)`).

---

## 5. Hyperparameter Tuning Experiments

Tuning was conducted systematically on **P3_5x5** changing one factor at a time across all 5 seeds.

### 5.1 Genetic Algorithm: Population Size Tuning
Fixed: `max_generations = 100`, `crossover_rate = 0.8`, `elitism = 2`.

| Population Size | Success Rate | Average Generations to Solve | Average Runtime (ms) | Observation |
|---|---|---|---|---|
| **20** | 100% | 7.8 | **3.25 ms** | Fast for small/medium, but risk of premature convergence on larger boards. |
| **50** | 100% | 6.4 | 6.48 ms | Good balance of diversity and speed. |
| **100 (Default)**| 100% | 6.6 | 12.46 ms | Robust diversity; recommended default. |
| **200** | 100% | **2.8** | 12.04 ms | High diversity resolves in fewer generations, but higher evaluation overhead per generation. |

### 5.2 Genetic Algorithm: Crossover Rate Tuning
Fixed: `population_size = 100`, `max_generations = 100`.

| Crossover Rate | Success Rate | Average Runtime (ms) | Analysis |
|---|---|---|---|
| **0.50** | 100% | 13.90 ms | Insufficient recombination; relies heavily on random mutation. |
| **0.70** | 100% | **8.82 ms** | Fast convergence; optimal balance for 5×5. |
| **0.80 (Default)**| 100% | 14.12 ms | Standard canonical rate; reliable exploration. |
| **0.95** | 100% | 10.58 ms | High gene disruption; slightly slower to stabilize fine-grained constraints. |

### 5.3 Memetic Algorithm: Local Search Depth (`max_ls_steps`)
Fixed: `pop_size = 100`, `ls_individuals = 2`, `ls_frequency = 1`.

| Max LS Steps | Success Rate | Average LS Improvements | Average Runtime (ms) | Analysis |
|---|---|---|---|---|
| **2** | 100% | 1.0 | 5.64 ms | Shallow search; leaves remaining repair to GA. |
| **5** | 100% | 1.0 | 5.83 ms | Reaches local optimum quickly. |
| **10 (Default)** | 100% | 1.0 | 5.94 ms | Sufficient step budget without wasted CPU cycles. |
| **20** | 100% | 1.0 | 6.46 ms | Diminishing returns: local optimum reached in < 5 steps. |

### 5.4 Memetic Algorithm: Local Search Frequency (`ls_frequency`)
Fixed: `pop_size = 100`, `max_ls_steps = 10`, `ls_individuals = 2`.

| LS Frequency | Success Rate | Average Runtime (ms) | Analysis |
|---|---|---|---|
| **Every 1 Gen** | 100% | 5.77 ms | Aggressive local exploitation; highest success rate on hard puzzles. |
| **Every 2 Gen** | 100% | 5.76 ms | Comparable runtime; slightly less CPU time per generation. |
| **Every 5 Gen** | 100% | **5.13 ms** | Slightly faster for easy puzzles, but drops success rate on 7×7. |

---

## 6. Detailed Architectural Analysis & Trade-offs

```
                  ┌────────────────────────────────────────────────────────┐
                  │                 Algorithm Trade-offs                   │
                  └────────────────────────────────────────────────────────┘

    Backtracking (Exact)                   Genetic Algorithm (Global)              Memetic Algorithm (Hybrid)
    ─────────────────────                  ──────────────────────────              ──────────────────────────
    ✓ Exact & Complete                     ✓ Global exploration                    ✓ Exploitation + Exploration
    ✓ Proves Unsatisfiability              ✓ Handles loose constraints             ✓ 2× higher solve rate on hard
    ✓ Microsecond execution                ✗ Stochastically stalls on tight cuts   ✓ 2.25× faster convergence
    ✗ Worst-case O(3^E)                    ✗ Cannot prove impossibility            ✗ Slightly higher memory footprint
```

### 1. Backtracking Solver (`core/backtracking_solver.py`)
* **Strengths:** 
  - Complete algorithm: Guaranteed to find a solution if one exists, and uniquely capable of **proving that no solution exists**.
  - Extremely fast on planar graphs thanks to $O(1)$ upper degree pruning, lower capacity feasibility pruning, and geometric crossing aborts.
  - Required only **34 explored states** to solve the 7×7 puzzle.
* **Limitations:**
  - On theoretical worst-case dense configurations without early pruning triggers, state space scales as $O(3^{|E|})$.

### 2. Genetic Algorithm (`algorithms/ga/genetic_solver.py`)
* **Strengths:**
  - Robust global stochastic search capable of escaping local traps through population diversity and uniform crossover.
  - Solves standard puzzles (P1, P3) reliably within seconds.
* **Limitations:**
  - Struggle with **tight equality constraints**: Because Hashiwokakero requires exact island degrees and global graph connectivity, random crossover frequently disrupts existing valid degree pairings.
  - On the 7×7 puzzle, standard GA reached only a 40% success rate within 100 generations.
  - Bounded failure: cannot prove whether a puzzle is unsolvable.

### 3. Memetic Algorithm (`algorithms/ma/memetic_solver.py`)
* **Strengths:**
  - Combines the global explorative capability of GA with the intense local exploitability of Hill Climbing (`algorithms/ma/local_search.py`).
  - Local search pairwise degree transfers repair degree discrepancies without violating island degree conservation.
  - Doubles the success rate on hard puzzles (80% vs 40%) and halves runtime on medium puzzles compared to pure GA.
* **Limitations:**
  - Computational overhead per generation is slightly higher than pure GA due to neighborhood evaluations.

---

## 7. Recommended Production Configurations

Based on the empirical tuning data, the following default parameter profiles are recommended:

```python
PRODUCTION_CONFIGS = {
    "backtracking": {
        "max_states": 100_000,
        "timeout_ms": 10_000,
        "value_order": [1, 2, 0],
    },
    "genetic": {
        "population_size": 100,
        "max_generations": 150,
        "crossover_rate": 0.75,
        "mutation_rate": None,  # 1 / len(candidates)
        "elitism_count": 2,
        "tournament_size": 3,
        "timeout_ms": 10_000,
    },
    "memetic": {
        "population_size": 100,
        "max_generations": 150,
        "crossover_rate": 0.75,
        "elitism_count": 2,
        "tournament_size": 3,
        "max_ls_steps": 10,
        "ls_individuals": 2,
        "ls_frequency": 1,
        "timeout_ms": 10_000,
    },
}
```

---

## 8. Conclusion & Sign-off

* All three algorithms adhere 100% to the approved Data Model (`docs/DATA_MODEL.md`) and Algorithm Interface (`docs/ALGORITHM_INTERFACE.md`).
* The Unified Algorithm Runner independently validates every solution, ensuring 0% invalid output leakage.
* The evaluation satisfies all criteria of Task `[S3-02] Sprint 3 Algorithm Tuning & Acceptance`.
