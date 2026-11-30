import { useState } from "react";
import Board from "./Board";
import { generatePuzzle, type Difficulty } from "./sudoku";

type Mode = "play" | "setup";

const EMPTY: number[] = Array(81).fill(0);

export default function App() {
  const [mode, setMode] = useState<Mode>("play");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [puzzle, setPuzzle] = useState<number[]>(() => generatePuzzle("easy"));
  const [playBoard, setPlayBoard] = useState<number[]>(puzzle);
  const [setupBoard, setSetupBoard] = useState<number[]>(EMPTY);
  const [round, setRound] = useState(0);

  // Pick what the board shows depending on the mode
  const board = mode === "play" ? playBoard : setupBoard;
  const givens = mode === "play" ? puzzle : EMPTY;
  const setBoard = mode === "play" ? setPlayBoard : setSetupBoard;
  const solved = mode === "play" && !playBoard.includes(0);

  function newPuzzle() {
    const p = generatePuzzle(difficulty);
    setPuzzle(p);
    setPlayBoard(p);
    setRound(round + 1);
  }

  function clearSetup() {
    setSetupBoard(EMPTY);
    setRound(round + 1);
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

      <Board
        key={`${mode}-${round}`}
        board={board}
        givens={givens}
        onBoardChange={setBoard}
      />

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
            <button onClick={newPuzzle}>New puzzle</button>
          </>
        ) : (
          <button onClick={clearSetup}>Clear</button>
        )}
      </div>

      {solved && <p className="success">Solved!</p>}
    </main>
  );
}