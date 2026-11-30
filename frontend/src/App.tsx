import { useEffect, useState } from "react";
import Board from "./Board";
import { generatePuzzle, solvePuzzle } from "./apiService";
import { type Difficulty } from "./sudoku";

type Mode = "play" | "setup";

const EMPTY: number[] = Array(81).fill(0);

function errorText(err: unknown): string {
  return err instanceof Error ? err.message : "Something went wrong";
}

export default function App() {
  const [mode, setMode] = useState<Mode>("play");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [puzzle, setPuzzle] = useState<number[]>(EMPTY);
  const [playBoard, setPlayBoard] = useState<number[]>(EMPTY);
  const [setupBoard, setSetupBoard] = useState<number[]>(EMPTY);
  const [round, setRound] = useState(0);
  const [loading, setLoading] = useState(true);
  const [solving, setSolving] = useState(false);
  const [error, setError] = useState("");

  // Fetch a puzzle on mount and whenever the difficulty changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    generatePuzzle(difficulty)
      .then((p) => {
        if (cancelled) return;
        setPuzzle(p);
        setPlayBoard(p);
        setRound((r) => r + 1);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(errorText(err));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [difficulty]);

  const board = mode === "play" ? playBoard : setupBoard;
  const givens = mode === "play" ? puzzle : EMPTY;
  const setBoard = mode === "play" ? setPlayBoard : setSetupBoard;
  const solved = mode === "play" && !loading && !playBoard.includes(0);
  const showLoading = mode === "play" && loading;

  function newPuzzle() {
    setLoading(true);
    setError("");
    generatePuzzle(difficulty)
      .then((p) => {
        setPuzzle(p);
        setPlayBoard(p);
        setRound((r) => r + 1);
        setLoading(false);
      })
      .catch((err) => {
        setError(errorText(err));
        setLoading(false);
      });
  }

  function clearSetup() {
    setSetupBoard(EMPTY);
    setError("");
    setRound((r) => r + 1);
  }

  function solveBoard() {
    // In play mode, solve the original puzzle (your own entries could lead to a dead end)
    const input = mode === "play" ? puzzle : setupBoard;
    setSolving(true);
    setError("");
    solvePuzzle(input)
      .then((solution) => {
        setBoard(solution);
        setSolving(false);
      })
      .catch((err) => {
        setError(errorText(err));
        setSolving(false);
      });
  }

  return (
    <main>
      <h1>Sudoku</h1>

      <div className="tabs">
        <button
          className={mode === "play" ? "tab active" : "tab"}
          onClick={() => setMode("play")}
        >
          Play
        </button>
        <button
          className={mode === "setup" ? "tab active" : "tab"}
          onClick={() => setMode("setup")}
        >
          Setup
        </button>
      </div>

      {showLoading ? (
        <p className="loading">Generating puzzle…</p>
      ) : (
        <Board
          key={`${mode}-${round}`}
          board={board}
          givens={givens}
          onBoardChange={setBoard}
        />
      )}

      <div className="controls">
        {mode === "play" ? (
          <>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <button onClick={newPuzzle} disabled={loading}>
              {loading ? "Generating…" : "New puzzle"}
            </button>
          </>
        ) : (
          <button onClick={clearSetup}>Clear</button>
        )}

        <button onClick={solveBoard} disabled={loading || solving}>
          {solving ? "Solving…" : "Solve"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {solved && <p className="success">Solved!</p>}
    </main>
  );
}