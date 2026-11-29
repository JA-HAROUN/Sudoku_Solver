import { useEffect, useMemo, useState } from "react";
import Board from "./components/Board";
import { findConflicts } from "./utils/conflicts";
import {
  generatePuzzle,
  isSolvable,
  solveWithSteps,
  type Difficulty,
  type Step,
} from "./solver";

type Mode = "agent" | "custom";

// A solver run: the starting board and every move the solver made.
interface Run {
  base: number[];
  steps: Step[];
}

const EMPTY: number[] = Array(81).fill(0);
const NO_CONFLICTS = new Set<number>();

export default function App() {
  const [mode, setMode] = useState<Mode>("agent");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [agentBoard, setAgentBoard] = useState<number[]>(() =>
    generatePuzzle("easy")
  );
  const [customBoard, setCustomBoard] = useState<number[]>(EMPTY);
  const [message, setMessage] = useState("");

  // Animation state
  const [run, setRun] = useState<Run | null>(null);
  const [applied, setApplied] = useState(0); // how many steps are shown
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(10); // steps per second

  const locked = mode === "agent" || run !== null;
  const currentBoard = mode === "agent" ? agentBoard : customBoard;

  // Rebuild the board from the first `applied` steps.
  const shown = useMemo(() => {
    if (!run) return currentBoard;
    const board = [...run.base];
    for (let s = 0; s < applied; s++) {
      board[run.steps[s].cell] = run.steps[s].value;
    }
    return board;
  }, [run, applied, currentBoard]);

  const givens = run ? run.base : mode === "agent" ? agentBoard : EMPTY;
  const conflicts = locked ? NO_CONFLICTS : findConflicts(customBoard);
  const lastStep = run && applied > 0 ? run.steps[applied - 1] : null;
  const finished = run !== null && applied >= run.steps.length;

  // Play: show the next step after a short delay.
  useEffect(() => {
    if (!playing || !run) return;
    if (applied >= run.steps.length) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setApplied((a) => a + 1), 1000 / speed);
    return () => clearTimeout(id);
  }, [playing, applied, run, speed]);

  function stopRun() {
    setRun(null);
    setApplied(0);
    setPlaying(false);
  }

  function switchMode(next: Mode) {
    stopRun();
    setMode(next);
    setMessage("");
  }

  function setCell(index: number, value: number) {
    if (locked) return;
    setCustomBoard((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    setMessage("");
  }

  function newPuzzle() {
    stopRun();
    setAgentBoard(generatePuzzle(difficulty));
    setMessage("");
  }

  function clearBoard() {
    stopRun();
    setCustomBoard(EMPTY);
    setMessage("");
  }

  function handleSolve() {
    if (findConflicts(currentBoard).size > 0) {
      setMessage("Fix the red cells first.");
      return;
    }
    const result = solveWithSteps(currentBoard);
    if (!result.solved) {
      setMessage("This board has no solution.");
      return;
    }
    setRun({ base: currentBoard, steps: result.steps });
    setApplied(0);
    setPlaying(true);
    setMessage("");
  }

  function checkBoard() {
    if (findConflicts(customBoard).size > 0) {
      setMessage("Some cells break a rule. Fix the red cells first.");
    } else if (customBoard.every((v) => v === 0)) {
      setMessage("The board is empty. Enter some numbers first.");
    } else if (isSolvable(customBoard)) {
      setMessage("This puzzle has a solution.");
    } else {
      setMessage("No solution exists for these numbers.");
    }
  }

  function togglePlay() {
    if (!run) return;
    if (applied >= run.steps.length) setApplied(0); // replay from the start
    setPlaying((p) => !p);
  }

  return (
    <main>
      <h1>Sudoku Solver</h1>

      <div className="tabs">
        <button
          className={mode === "agent" ? "tab active" : "tab"}
          onClick={() => switchMode("agent")}
        >
          Agent solves
        </button>
        <button
          className={mode === "custom" ? "tab active" : "tab"}
          onClick={() => switchMode("custom")}
        >
          Enter your own
        </button>
      </div>

      <Board
        board={shown}
        givens={givens}
        conflicts={conflicts}
        readOnly={locked}
        activeCell={lastStep ? lastStep.cell : null}
        onChange={setCell}
      />

      {run === null ? (
        <div className="controls">
          {mode === "agent" && (
            <>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                <option value="easy">Easy</option>
                <option value="medium">Intermediate</option>
                <option value="hard">Hard</option>
              </select>
              <button onClick={newPuzzle}>New puzzle</button>
            </>
          )}

          {mode === "custom" && (
            <>
              <button onClick={checkBoard}>Check solvable</button>
              <button onClick={clearBoard}>Clear</button>
            </>
          )}

          <button onClick={handleSolve}>Solve</button>
        </div>
      ) : (
        <>
          <div className="controls">
            <button
              onClick={() => {
                setPlaying(false);
                setApplied(0);
              }}
            >
              Restart
            </button>
            <button onClick={togglePlay}>
              {playing ? "Pause" : finished ? "Replay" : "Play"}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setApplied((a) => a + 1);
              }}
              disabled={finished}
            >
              Step
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setApplied(run.steps.length);
              }}
              disabled={finished}
            >
              Skip to end
            </button>
            <button onClick={stopRun}>
              {mode === "agent" ? "Back to puzzle" : "Edit board"}
            </button>
          </div>

          <label className="speed">
            Speed: {speed} steps per second
            <input
              type="range"
              min={1}
              max={60}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
          </label>

          <p className="message">
            Step {applied} of {run.steps.length}
            {lastStep && `: ${lastStep.message}`}
          </p>
          {finished && <p className="message">Solved.</p>}
        </>
      )}

      {conflicts.size > 0 && (
        <p className="warning">
          Red cells repeat a number in their row, column or box.
        </p>
      )}
      {message && <p className="message">{message}</p>}
    </main>
  );
}