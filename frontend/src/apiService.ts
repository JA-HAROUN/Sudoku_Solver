const BASE_URL = "/sudoku";

async function post(path: string, body: object): Promise<number[]> {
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

    const data: { board: number[] } = await response.json();
    return data.board;
}

export function generatePuzzle(difficulty: string): Promise<number[]> {
    return post("generate", { difficulty });
}

export function solvePuzzle(board: number[]): Promise<number[]> {
    return post("solve", { board });
}