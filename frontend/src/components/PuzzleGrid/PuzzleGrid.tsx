import React, { useMemo } from "react";
import type { CandidateBridge, Island, TracePhase } from "../../types";
import "./PuzzleGrid.css";

interface PuzzleGridProps {
  rows: number;
  cols: number;
  islands: Island[];
  candidateBridges: CandidateBridge[];
  solvedBridgeCounts: Record<string, 0 | 1 | 2> | null;
  activeEdgeId?: string | null;
  activePhase?: TracePhase | null;
  onCellClick: (row: number, col: number) => void;
  onIslandRightClick: (id: string) => void;
  onIslandCycleValue: (id: string) => void;
}

const CELL_SIZE = 60;
const ISLAND_RADIUS = 21;
const PADDING = 34;
const BRIDGE_GAP = 5;

export function PuzzleGrid({
  rows,
  cols,
  islands,
  candidateBridges,
  solvedBridgeCounts,
  activeEdgeId = null,
  activePhase = null,
  onCellClick,
  onIslandRightClick,
  onIslandCycleValue,
}: PuzzleGridProps) {
  const svgWidth = cols * CELL_SIZE + PADDING * 2;
  const svgHeight = rows * CELL_SIZE + PADDING * 2;

  const islandByPosition = useMemo(
    () => new Map(islands.map((island) => [`${island.row}:${island.col}`, island])),
    [islands]
  );

  const islandById = useMemo(
    () => new Map(islands.map((island) => [island.id, island])),
    [islands]
  );

  // Live island degree computation when displaying a solution or solving trace
  const actualDegrees = useMemo(() => {
    if (!solvedBridgeCounts || candidateBridges.length === 0) return null;
    const deg = new Map<string, number>();
    for (const isl of islands) {
      deg.set(isl.id, 0);
    }
    for (const edge of candidateBridges) {
      const count = solvedBridgeCounts[edge.id] as number | undefined;
      if (!count) continue;
      deg.set(edge.from, (deg.get(edge.from) ?? 0) + count);
      deg.set(edge.to, (deg.get(edge.to) ?? 0) + count);
    }
    return deg;
  }, [islands, candidateBridges, solvedBridgeCounts]);

  // Live geometric crossing detection among currently displayed bridges (highlights red in GA/MA replay)
  const crossingEdgeIds = useMemo(() => {
    const crossed = new Set<string>();
    if (!solvedBridgeCounts || candidateBridges.length === 0) return crossed;

    const activeHoriz: { id: string; r: number; c1: number; c2: number }[] = [];
    const activeVert: { id: string; c: number; r1: number; r2: number }[] = [];

    for (const edge of candidateBridges) {
      const count = solvedBridgeCounts[edge.id] as number | undefined;
      if (!count) continue;
      const fromIsl = islandById.get(edge.from);
      const toIsl = islandById.get(edge.to);
      if (!fromIsl || !toIsl) continue;

      if (edge.orientation === "horizontal") {
        activeHoriz.push({
          id: edge.id,
          r: fromIsl.row,
          c1: Math.min(fromIsl.col, toIsl.col),
          c2: Math.max(fromIsl.col, toIsl.col),
        });
      } else {
        activeVert.push({
          id: edge.id,
          c: fromIsl.col,
          r1: Math.min(fromIsl.row, toIsl.row),
          r2: Math.max(fromIsl.row, toIsl.row),
        });
      }
    }

    for (const h of activeHoriz) {
      for (const v of activeVert) {
        if (h.c1 < v.c && v.c < h.c2 && v.r1 < h.r && h.r < v.r2) {
          crossed.add(h.id);
          crossed.add(v.id);
        }
      }
    }
    return crossed;
  }, [candidateBridges, solvedBridgeCounts, islandById]);

  function cellCenter(row: number, col: number): [number, number] {
    return [PADDING + col * CELL_SIZE + CELL_SIZE / 2, PADDING + row * CELL_SIZE + CELL_SIZE / 2];
  }

  // Build bridge rendering data
  const bridgeLines: React.ReactNode[] = [];

  if (candidateBridges.length > 0 && solvedBridgeCounts) {
    for (const edge of candidateBridges) {
      const count = solvedBridgeCounts[edge.id] as number | undefined;
      const isActiveEdge = activeEdgeId === edge.id;
      const isPrunedEdge = isActiveEdge && activePhase?.startsWith("prune_");
      const isBacktrackEdge = isActiveEdge && activePhase === "backtrack";

      if (!count && !isPrunedEdge && !isBacktrackEdge) continue;

      const fromIsland = islandById.get(edge.from);
      const toIsland = islandById.get(edge.to);
      if (!fromIsland || !toIsland) continue;

      const [x1, y1] = cellCenter(fromIsland.row, fromIsland.col);
      const [x2, y2] = cellCenter(toIsland.row, toIsland.col);

      const isCrossing = crossingEdgeIds.has(edge.id);
      const extraClass = isPrunedEdge
        ? "bridge-pruned"
        : isBacktrackEdge
        ? "bridge-backtrack"
        : isCrossing
        ? "bridge-crossing"
        : isActiveEdge && activePhase === "assign"
        ? "bridge-active"
        : "";

      if (!count || count === 1) {
        bridgeLines.push(
          <line
            key={`bridge-${edge.id}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className={`bridge-single ${extraClass}`.trim()}
          />
        );
      } else {
        const isHorizontal = edge.orientation === "horizontal";
        const dx = isHorizontal ? 0 : BRIDGE_GAP;
        const dy = isHorizontal ? BRIDGE_GAP : 0;

        bridgeLines.push(
          <React.Fragment key={`bridge-${edge.id}`}>
            <line
              x1={x1 - dx}
              y1={y1 - dy}
              x2={x2 - dx}
              y2={y2 - dy}
              className={`bridge-double ${extraClass}`.trim()}
            />
            <line
              x1={x1 + dx}
              y1={y1 + dy}
              x2={x2 + dx}
              y2={y2 + dy}
              className={`bridge-double ${extraClass}`.trim()}
            />
          </React.Fragment>
        );
      }
    }
  }

  return (
    <div className="puzzle-grid-container">
      <div className="chess-board-frame">
        <svg
          width={svgWidth}
          height={svgHeight}
          className="puzzle-grid-svg"
        >
          <defs>
            <filter id="island-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#3a200a" floodOpacity="0.35" />
            </filter>
          </defs>

          {/* Board Outer Border */}
          <rect
            x={PADDING - 8}
            y={PADDING - 8}
            width={cols * CELL_SIZE + 16}
            height={rows * CELL_SIZE + 16}
            className="board-outer-border"
          />

          {/* Checkered cells */}
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => {
              const [cx, cy] = cellCenter(r, c);
              const isAlternate = (r + c) % 2 === 1;
              return (
                <rect
                  key={`cell-${r}-${c}`}
                  x={cx - CELL_SIZE / 2}
                  y={cy - CELL_SIZE / 2}
                  width={CELL_SIZE}
                  height={CELL_SIZE}
                  className={`grid-cell ${isAlternate ? "cell-dark" : "cell-light"}`}
                  onClick={() => {
                    const existing = islandByPosition.get(`${r}:${c}`);
                    if (existing) {
                      onIslandCycleValue(existing.id);
                    } else {
                      onCellClick(r, c);
                    }
                  }}
                />
              );
            })
          )}

          {/* Center dots */}
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: cols }, (_, c) => {
              const [cx, cy] = cellCenter(r, c);
              if (islandByPosition.has(`${r}:${c}`)) return null;
              return (
                <circle
                  key={`dot-${r}-${c}`}
                  cx={cx}
                  cy={cy}
                  r={2.5}
                  className="grid-center-dot"
                />
              );
            })
          )}

          {/* Bridge Lines (rendered BELOW islands) */}
          {bridgeLines}

          {/* Islands */}
          {islands.map((island) => {
            const [cx, cy] = cellCenter(island.row, island.col);
            const actual = actualDegrees?.get(island.id);
            const stateClass =
              actual === undefined
                ? ""
                : actual === island.required_bridges
                ? "island-satisfied"
                : actual > island.required_bridges
                ? "island-violated"
                : "";

            return (
              <g
                key={island.id}
                className={`island-group ${stateClass}`.trim()}
                onClick={() => onIslandCycleValue(island.id)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  onIslandRightClick(island.id);
                }}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={ISLAND_RADIUS + 3}
                  className="island-halo"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={ISLAND_RADIUS}
                  className="island-circle"
                  filter="url(#island-shadow)"
                />
                <text
                  x={cx}
                  y={cy + 6}
                  className="island-value-text"
                >
                  {island.required_bridges}
                </text>
                <text
                  x={cx}
                  y={cy + ISLAND_RADIUS + 13}
                  className="island-id-text"
                >
                  {island.id}
                </text>
              </g>
            );
          })}

          {/* Empty hint */}
          {islands.length === 0 && (
            <text
              x={svgWidth / 2}
              y={svgHeight / 2}
              className="grid-empty-hint"
            >
              Click any square to place an island
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}
