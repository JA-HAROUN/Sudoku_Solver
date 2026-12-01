const BASE_URL = "/sudoku";

export interface SolverStep {
    sequence: number;
    type: string;
    message: string;
    cellIndex: number | null;
    domainBefore: number[] | null;
    domainAfter: number[] | null;
}

export interface SolveResponse {
    board: number[];
    steps: SolverStep[];
}

async function post<T>(path: string, body: object): Promise<T> {
    const response = await fetch(`${BASE_URL}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        // Your GlobalExceptionHandler sends the message as plain text
        const text = await response.text();
        throw new Error(text || `Request failed (${response.status})`);
    }

    return response.json() as Promise<T>;
}

export function generatePuzzle(difficulty: string): Promise<number[]> {
    return post<{ board: number[] }>("generate", { difficulty }).then((data) => data.board);
}

export function solvePuzzle(board: number[]): Promise<SolveResponse> {
    return post("solve", { board });
}