const BASE_URL = "http://localhost:3000/sudoku";

export interface GeneratePuzzleResponse {
    board: number[];
}

export interface SolvePuzzleResponse {
    board: number[];
}

/**
 * Ask the backend to generate a new puzzle at the given difficulty.
 */
export async function generatePuzzle(difficulty: string): Promise<number[]> {
    const response = await fetch(`${BASE_URL}/sudoku/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ difficulty }),
    });

    if (!response.ok) {
        throw new Error(`Failed to generate puzzle: ${response.statusText}`);
    }

    const data: GeneratePuzzleResponse = await response.json();
    return data.board;
}

/**
 * Send a user-filled board to the backend to be solved.
 */
export async function solvePuzzle(board: number[]): Promise<number[]> {
    const response = await fetch(`${BASE_URL}/sudoku/solve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ board }),
    });

    if (!response.ok) {
        throw new Error(`Failed to solve puzzle: ${response.statusText}`);
    }

    const data: SolvePuzzleResponse = await response.json();
    return data.board;
}