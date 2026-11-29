/**
 * Finds the set of cell indexes that contain conflicting values.
 * @param board 
 * @returns A set of cell indexes that contain conflicting values.
 */
export function findConflicts(board: number[]): Set<number> {
    const bad = new Set<number>();

    for (let i = 0; i < 81; i++) {
        if (board[i] === 0) continue;

        for (let j = i + 1; j < 81; j++) {
            if (board[j] !== board[i]) continue;

            const sameRow = Math.floor(i / 9) === Math.floor(j / 9);
            const sameCol = i % 9 === j % 9;
            const sameBox =
                Math.floor(i / 27) === Math.floor(j / 27) &&
                Math.floor((i % 9) / 3) === Math.floor((j % 9) / 3);

            if (sameRow || sameCol || sameBox) {
                bad.add(i);
                bad.add(j);
            }
        }
    }

    return bad;
}