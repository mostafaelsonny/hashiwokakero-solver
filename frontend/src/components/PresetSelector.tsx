import React from "react";
import { P1_PRESET, P2_PRESET, P3_PRESET } from "../config/presets";
import type { Puzzle } from "../types";

interface PresetSelectorProps {
  onSelectPreset: (preset: Puzzle) => void;
}

export function PresetSelector({ onSelectPreset }: PresetSelectorProps) {
  return (
    <div className="preset-group">
      <div className="preset-title">
        <span>📐</span> Reference Puzzles
      </div>
      <div className="preset-btn-row">
        <button
          className="preset-btn"
          onClick={() => onSelectPreset(P1_PRESET)}
          title="3x3 Grid with 4 Corner Islands (2 bridges each)"
        >
          P1 (3×3)
        </button>
        <button
          className="preset-btn"
          onClick={() => onSelectPreset(P2_PRESET)}
          title="3x5 Grid with Crossing Test Setup"
        >
          P2 (Crossing)
        </button>
        <button
          className="preset-btn"
          onClick={() => onSelectPreset(P3_PRESET)}
          title="5x5 Grid with 7 Islands (Mixed bridge counts)"
        >
          P3 (5×5)
        </button>
      </div>
    </div>
  );
}
