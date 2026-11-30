import { generatePuzzle as fetchPuzzle } from "./apiService";

export type Difficulty = "easy" | "medium" | "hard";

export interface MoveProblem {
    message: string;
    cells: number[]; // the cells that already hold this digit
}

/**
 * Live constraint check — stays entirely in the frontend (bonus requirement).
 */
export function checkMove(
    board: number[],
    index: number,
    digit: number
): MoveProblem | null {
    const row = Math.floor(index / 9);
    const col = index % 9;

    let message = "";
    const cells: number[] = [];

    for (let j = 0; j < 81; j++) {
        if (j === index || board[j] !== digit) continue;

        const r = Math.floor(j / 9);
        const c = j % 9;

        const sameRow = r === row;
        const sameCol = c === col;
        const sameBox =
            Math.floor(r / 3) === Math.floor(row / 3) &&
            Math.floor(c / 3) === Math.floor(col / 3);

        if (!sameRow && !sameCol && !sameBox) continue;

        cells.push(j);
        if (message === "") {
            if (sameRow) message = `${digit} is already in this row`;
            else if (sameCol) message = `${digit} is already in this column`;
            else message = `${digit} is already in this box`;
        }
    }

    return cells.length > 0 ? { message, cells } : null;
}

/**
 * Async wrapper — delegates puzzle generation to the backend.
 * The old local backtracking `fill()` has been removed.
 */
export async function generatePuzzle(difficulty: Difficulty): Promise<number[]> {
    return fetchPuzzle(difficulty);
}