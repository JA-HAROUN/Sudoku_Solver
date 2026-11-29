import { findConflicts } from "../utils/conflicts";

export type Difficulty = "easy" | "medium" | "hard";

// One move of the solver. value = 0 means "clear this cell" (backtracking).
export interface Step {
    cell: number;
    value: number;
    message: string;
}

const cellName = (i: number) => `r${Math.floor(i / 9) + 1}c${(i % 9) + 1}`;

// Can value v go in cell i without repeating in its row, column or box?
function canPlace(board: number[], i: number, v: number): boolean {
    const row = Math.floor(i / 9);
    const col = i % 9;

    for (let j = 0; j < 81; j++) {
        if (j === i || board[j] !== v) continue;
        const r = Math.floor(j / 9);
        const c = j % 9;
        const sameBox =
            Math.floor(r / 3) === Math.floor(row / 3) &&
            Math.floor(c / 3) === Math.floor(col / 3);
        if (r === row || c === col || sameBox) return false;
    }
    return true;
}

// Backtracking that picks the cell with the fewest options first.
// If a steps array is given, every move is recorded in it.
function search(board: number[], steps?: Step[]): boolean {
    let best = -1;
    let bestOptions: number[] = [];

    for (let i = 0; i < 81; i++) {
        if (board[i] !== 0) continue;

        const options = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) =>
            canPlace(board, i, v)
        );
        if (options.length === 0) return false; // dead end

        if (best === -1 || options.length < bestOptions.length) {
            best = i;
            bestOptions = options;
            if (options.length === 1) break;
        }
    }

    if (best === -1) return true; // no empty cells left: solved

    for (const v of bestOptions) {
        board[best] = v;
        steps?.push({
            cell: best,
            value: v,
            message:
                bestOptions.length === 1
                    ? `Only ${v} fits in ${cellName(best)}`
                    : `Try ${v} in ${cellName(best)}`,
        });
        if (search(board, steps)) return true;

        board[best] = 0;
        steps?.push({
            cell: best,
            value: 0,
            message: `Backtrack: clear ${cellName(best)}`,
        });
    }
    return false;
}

// Solves the board and records every move.
export function solveWithSteps(board: number[]): {
    solved: boolean;
    steps: Step[];
} {
    if (findConflicts(board).size > 0) return { solved: false, steps: [] };
    const steps: Step[] = [];
    const solved = search([...board], steps);
    return { solved, steps };
}

export function isSolvable(board: number[]): boolean {
    if (findConflicts(board).size > 0) return false;
    return search([...board]);
}

// Naive backtracking, only used to build a random full board.
function fill(board: number[]): boolean {
    const i = board.indexOf(0);
    if (i === -1) return true;

    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    for (const v of digits) {
        if (canPlace(board, i, v)) {
            board[i] = v;
            if (fill(board)) return true;
            board[i] = 0;
        }
    }
    return false;
}

// Makes a random full board, then erases some cells.
export function generatePuzzle(difficulty: Difficulty): number[] {
    const board: number[] = Array(81).fill(0);
    fill(board);

    const toRemove = { easy: 36, medium: 46, hard: 54 }[difficulty];
    const cells = Array.from({ length: 81 }, (_, i) => i).sort(
        () => Math.random() - 0.5
    );
    for (const i of cells.slice(0, toRemove)) board[i] = 0;

    return board;
}