export type Highlight = "same" | "used" | null;

interface CellProps {
    index: number;
    value: number;
    locked: boolean;
    flash: boolean;
    traceFocus: boolean;
    highlight: Highlight;
    onChange: (index: number, digit: number) => void;
    onHover: (index: number | null) => void;
}

export default function Cell({
    index,
    value,
    locked,
    flash,
    traceFocus,
    highlight,
    onChange,
    onHover,
}: CellProps) {
    const row = Math.floor(index / 9);
    const col = index % 9;

    const classes = ["cell"];
    if (col % 3 === 2 && col < 8) classes.push("box-right");
    if (row % 3 === 2 && row < 8) classes.push("box-bottom");
    if (flash) classes.push("flash");
    if (traceFocus) classes.push("trace-focus");
    if (highlight) classes.push("hl-" + highlight);
    if (locked) classes.push("given");

    return (
        <input
            className={classes.join(" ")}
            value={value === 0 ? "" : value}
            readOnly={locked}
            inputMode="numeric"
            onMouseEnter={() => onHover(index)}
            onMouseLeave={() => onHover(null)}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
                const text = e.target.value;
                if (text === "") {
                    onChange(index, 0);
                    return;
                }
                const digit = Number(text.slice(-1));
                if (digit >= 1 && digit <= 9) onChange(index, digit);
            }}
        />
    );
}