interface BoardProps {
    board: number[];
    givens: number[];
    conflicts: Set<number>;
    readOnly: boolean;
    activeCell: number | null;
    onChange: (index: number, value: number) => void;
}

export default function Board({
    board,
    givens,
    conflicts,
    readOnly,
    activeCell,
    onChange,
}: BoardProps) {
    return (
        <div className="board">
            {board.map((value, i) => {
                const row = Math.floor(i / 9);
                const col = i % 9;

                const classes = ["cell"];
                if (col % 3 === 2 && col < 8) classes.push("box-right");
                if (row % 3 === 2 && row < 8) classes.push("box-bottom");
                if (conflicts.has(i)) classes.push("conflict");
                if (givens[i] !== 0) classes.push("given");
                else if (value !== 0 && readOnly) classes.push("solved");
                if (i === activeCell) classes.push("active");

                return (
                    <input
                        key={i}
                        className={classes.join(" ")}
                        value={value === 0 ? "" : value}
                        readOnly={readOnly}
                        inputMode="numeric"
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => {
                            const digit = Number(e.target.value.slice(-1));
                            onChange(i, digit >= 1 && digit <= 9 ? digit : 0);
                        }}
                    />
                );
            })}
        </div>
    );
}