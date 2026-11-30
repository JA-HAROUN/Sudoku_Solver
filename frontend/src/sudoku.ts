export type Difficulty = "easy" | "medium" | "hard";

export interface MoveProblem {
    message: string;
    cells: number[]; // the cells that already hold this digit
}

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


// Fills an empty board with a random valid solution (backtracking).
function fill(board: number[]): boolean {
    const i = board.indexOf(0);
    if (i === -1) return true; // no empty cells left

    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    for (const d of digits) {
        if (checkMove(board, i, d) === null) {
            board[i] = d;
            if (fill(board)) return true;
            board[i] = 0; // dead end: undo and try the next digit
        }
    }
    return false;
}

// MOCK GENERATOR: runs in the frontend for now.
// Later, replace the body with a call to the backend.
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