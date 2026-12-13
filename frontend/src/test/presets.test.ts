import { describe, expect, it } from "vitest";
import { formatMetricValue } from "../components/MetricsGrid";
import { P1_PRESET, P2_PRESET, P3_PRESET, P4_PDF_PRESET } from "../config/presets";

describe("Preset Configurations", () => {
  it("P1 preset is valid and within bounds", () => {
    expect(P1_PRESET.rows).toBe(3);
    expect(P1_PRESET.cols).toBe(3);
    expect(P1_PRESET.islands).toHaveLength(4);
    for (const isl of P1_PRESET.islands) {
      expect(isl.row).toBeLessThan(3);
      expect(isl.col).toBeLessThan(3);
      expect(isl.required_bridges).toBeGreaterThanOrEqual(1);
      expect(isl.required_bridges).toBeLessThanOrEqual(8);
    }
  });

  it("P2 crossing preset has even bridge sum", () => {
    const sum = P2_PRESET.islands.reduce((acc, isl) => acc + isl.required_bridges, 0);
    expect(sum % 2).toBe(0);
    expect(P2_PRESET.islands).toHaveLength(4);
  });

  it("P3 5x5 preset has 7 islands and even bridge sum", () => {
    expect(P3_PRESET.rows).toBe(5);
    expect(P3_PRESET.cols).toBe(5);
    expect(P3_PRESET.islands).toHaveLength(7);
    const sum = P3_PRESET.islands.reduce((acc, isl) => acc + isl.required_bridges, 0);
    expect(sum % 2).toBe(0);
    for (const isl of P3_PRESET.islands) {
      expect(isl.row).toBeLessThan(5);
      expect(isl.col).toBeLessThan(5);
    }
  });

  it("P4 PDF 7x7 classic preset has 24 islands, central 8, and even bridge sum", () => {
    expect(P4_PDF_PRESET.rows).toBe(7);
    expect(P4_PDF_PRESET.cols).toBe(7);
    expect(P4_PDF_PRESET.islands).toHaveLength(24);
    expect(P4_PDF_PRESET.islands.some((i) => i.required_bridges === 8)).toBe(true);
    const sum = P4_PDF_PRESET.islands.reduce((acc, isl) => acc + isl.required_bridges, 0);
    expect(sum % 2).toBe(0);
    for (const isl of P4_PDF_PRESET.islands) {
      expect(isl.row).toBeLessThan(7);
      expect(isl.col).toBeLessThan(7);
    }
  });
});

describe("Metrics Formatting", () => {
  it("formats best_fitness tuple array clearly", () => {
    expect(formatMetricValue("best_fitness", [2, 1, 0])).toBe("Deg:2 · X:1 · Sub:0");
  });

  it("formats runtime_ms with two decimal places", () => {
    expect(formatMetricValue("runtime_ms", 1.2345)).toBe("1.23 ms");
  });
});
