import React, { useState } from "react";
import { ALGORITHMS } from "../config/algorithms.config";
import type { Algorithm, SolverConfig } from "../types";
import "./ControlPanel.css";

interface AlgorithmSelectorProps {
  algorithm: Algorithm;
  solverConfig: SolverConfig;
  onAlgorithmChange: (alg: Algorithm) => void;
  onConfigChange: (config: SolverConfig) => void;
}

export function AlgorithmSelector({
  algorithm,
  solverConfig,
  onAlgorithmChange,
  onConfigChange,
}: AlgorithmSelectorProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const updateField = <K extends keyof SolverConfig>(key: K, value: SolverConfig[K]) => {
    onConfigChange({ ...solverConfig, [key]: value });
  };

  return (
    <div className="control-panel">
      <h3 className="control-panel-title">
        <span>🧠</span> Solving Algorithm
      </h3>

      <div className="form-group">
        <div className="radio-group">
          {ALGORITHMS.map((alg) => {
            const isActive = algorithm === alg.value;
            return (
              <label
                key={alg.value}
                className={`radio-card ${isActive ? "active" : ""}`}
              >
                <div className="radio-card-header">
                  <input
                    type="radio"
                    name="algorithm"
                    value={alg.value}
                    checked={isActive}
                    onChange={() => onAlgorithmChange(alg.value)}
                    className="radio-native"
                  />
                  <span className="radio-title">{alg.label}</span>
                </div>
                <span className="radio-desc">{alg.desc}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Watch Solving Process Toggle */}
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontSize: "12px",
          fontWeight: 700,
          color: "#3b2311",
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={solverConfig.record_trace !== false}
          onChange={(e) => updateField("record_trace", e.target.checked)}
          className="radio-native"
        />
        <span>🎬 Watch Solving Process (Replay)</span>
      </label>

      {/* Collapsible Algorithm Parameters */}
      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            color: "#7a502c",
            fontSize: "11px",
            fontWeight: 700,
            cursor: "pointer",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {showAdvanced ? "▾ Hide Parameters" : "▸ Tune Parameters (Optional)"}
        </button>

        {showAdvanced && (
          <div className="form-group" style={{ marginTop: "10px" }}>
            {algorithm === "backtracking" ? (
              <div className="grid-size-row">
                <span className="number-label" style={{ minWidth: "90px" }}>Max States</span>
                <input
                  type="number"
                  min={10}
                  max={500000}
                  step={1000}
                  value={solverConfig.max_states ?? 100000}
                  onChange={(e) =>
                    updateField("max_states", Math.max(10, parseInt(e.target.value) || 100000))
                  }
                  className="number-input"
                  style={{ width: "90px" }}
                />
              </div>
            ) : (
              <>
                <div className="grid-size-row">
                  <span className="number-label" style={{ minWidth: "90px" }}>Population</span>
                  <input
                    type="number"
                    min={10}
                    max={500}
                    step={10}
                    value={solverConfig.population_size ?? 100}
                    onChange={(e) =>
                      updateField("population_size", Math.max(10, parseInt(e.target.value) || 100))
                    }
                    className="number-input"
                    style={{ width: "80px" }}
                  />
                </div>
                <div className="grid-size-row">
                  <span className="number-label" style={{ minWidth: "90px" }}>Generations</span>
                  <input
                    type="number"
                    min={10}
                    max={1000}
                    step={10}
                    value={solverConfig.max_generations ?? 100}
                    onChange={(e) =>
                      updateField("max_generations", Math.max(10, parseInt(e.target.value) || 100))
                    }
                    className="number-input"
                    style={{ width: "80px" }}
                  />
                </div>
                <div className="grid-size-row">
                  <span className="number-label" style={{ minWidth: "90px" }}>Seed</span>
                  <input
                    type="number"
                    placeholder="Random"
                    value={solverConfig.seed ?? ""}
                    onChange={(e) =>
                      updateField(
                        "seed",
                        e.target.value === "" ? undefined : parseInt(e.target.value)
                      )
                    }
                    className="number-input"
                    style={{ width: "80px" }}
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
