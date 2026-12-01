import { useEffect, useState } from "react";
import Cell, { type Highlight } from "./Cell";
import { checkMove } from "./sudoku";

interface BoardProps {
    board: number[];
    givens: number[];
    onBoardChange: (next: number[]) => void;
    focusedCell?: number | null;
}

export default function Board({ board, givens, onBoardChange, focusedCell = null }: BoardProps) {
    const [message, setMessage] = useState("");
    const [flashing, setFlashing] = useState<number[]>([]);
    const [hovered, setHovered] = useState<number | null>(null);

    // After the flash starts, switch it off again after 0.7 seconds
    useEffect(() => {
        if (flashing.length === 0) return;
        const id = setTimeout(() => setFlashing([]), 700);
        return () => clearTimeout(id);
    }, [flashing]);

    // Derived data: the number under the mouse (0 = none)
    const hoveredValue = hovered === null ? 0 : board[hovered];

    function getHighlight(i: number): Highlight {
        if (hoveredValue === 0) return null; // mouse is not on a number
        if (board[i] === hoveredValue) return "same"; // a cell holding the number

        const row = Math.floor(i / 9);
        const col = i % 9;

        // Does any cell holding the number sit in this cell's row or column?
        const used = board.some(
            (v, j) =>
                v === hoveredValue && (Math.floor(j / 9) === row || j % 9 === col)
        );

        return used ? "used" : null;
    }

    function setCell(index: number, digit: number) {
        if (digit !== 0) {
            const problem = checkMove(board, index, digit);
            if (problem) {
                setMessage(problem.message);
                setFlashing(problem.cells);
                return;
            }
        }

        setMessage("");
        setFlashing([]);
        const next = [...board];
        next[index] = digit;
        onBoardChange(next);
    }

    return (
        <>
            <div className="board">
                {board.map((value, i) => (
                    <Cell
                        key={i}
                        index={i}
                        value={value}
                        locked={givens[i] !== 0}
                        flash={flashing.includes(i)}
                        traceFocus={focusedCell === i}
                        highlight={getHighlight(i)}
                        onChange={setCell}
                        onHover={setHovered}
                    />
                ))}
            </div>
            <p className="error">{message}</p>
        </>
    );
}