import type { Puzzle } from "../types";

export const P1_PRESET: Puzzle = {
  rows: 3,
  cols: 3,
  islands: [
    { id: "A", row: 0, col: 0, required_bridges: 2 },
    { id: "B", row: 0, col: 2, required_bridges: 2 },
    { id: "C", row: 2, col: 0, required_bridges: 2 },
    { id: "D", row: 2, col: 2, required_bridges: 2 },
  ],
};

export const P2_PRESET: Puzzle = {
  rows: 3,
  cols: 5,
  islands: [
    { id: "C", row: 0, col: 2, required_bridges: 1 },
    { id: "A", row: 1, col: 0, required_bridges: 1 },
    { id: "B", row: 1, col: 4, required_bridges: 1 },
    { id: "D", row: 2, col: 2, required_bridges: 1 },
  ],
};

export const P3_PRESET: Puzzle = {
  rows: 5,
  cols: 5,
  islands: [
    { id: "A", row: 0, col: 0, required_bridges: 3 },
    { id: "B", row: 0, col: 2, required_bridges: 3 },
    { id: "C", row: 0, col: 4, required_bridges: 2 },
    { id: "D", row: 2, col: 0, required_bridges: 2 },
    { id: "E", row: 2, col: 2, required_bridges: 4 },
    { id: "F", row: 2, col: 4, required_bridges: 2 },
    { id: "G", row: 4, col: 2, required_bridges: 2 },
  ],
};

// Exact 7x7 classic Hashiwokakero puzzle from AI310/CS361 Project PDF (Page 19)
export const P4_PDF_PRESET: Puzzle = {
  rows: 7,
  cols: 7,
  islands: [
    { id: "I1", row: 0, col: 0, required_bridges: 2 },
    { id: "I2", row: 0, col: 1, required_bridges: 3 },
    { id: "I3", row: 0, col: 3, required_bridges: 4 },
    { id: "I4", row: 0, col: 5, required_bridges: 2 },
    { id: "I5", row: 1, col: 6, required_bridges: 2 },
    { id: "I6", row: 2, col: 0, required_bridges: 1 },
    { id: "I7", row: 2, col: 1, required_bridges: 1 },
    { id: "I8", row: 2, col: 4, required_bridges: 1 },
    { id: "I9", row: 2, col: 5, required_bridges: 3 },
    { id: "I10", row: 2, col: 6, required_bridges: 3 },
    { id: "I11", row: 3, col: 0, required_bridges: 2 },
    { id: "I12", row: 3, col: 3, required_bridges: 8 },
    { id: "I13", row: 3, col: 5, required_bridges: 5 },
    { id: "I14", row: 3, col: 6, required_bridges: 2 },
    { id: "I15", row: 4, col: 0, required_bridges: 3 },
    { id: "I16", row: 4, col: 2, required_bridges: 3 },
    { id: "I17", row: 4, col: 6, required_bridges: 1 },
    { id: "I18", row: 5, col: 2, required_bridges: 2 },
    { id: "I19", row: 5, col: 5, required_bridges: 3 },
    { id: "I20", row: 5, col: 6, required_bridges: 4 },
    { id: "I21", row: 6, col: 0, required_bridges: 3 },
    { id: "I22", row: 6, col: 3, required_bridges: 3 },
    { id: "I23", row: 6, col: 4, required_bridges: 1 },
    { id: "I24", row: 6, col: 6, required_bridges: 2 },
  ],
};
