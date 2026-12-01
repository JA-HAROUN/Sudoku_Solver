import { useEffect, useState } from "react";
import Board from "./Board";
import { generatePuzzle, solvePuzzle, type SolverStep } from "./apiService";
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
  const [solverSteps, setSolverSteps] = useState<SolverStep[]>([]);
  const [selectedStep, setSelectedStep] = useState(0);
  const [stepsOpen, setStepsOpen] = useState(false);

  // Fetch a puzzle on mount and whenever the difficulty changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setSolverSteps([]);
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
  const currentStep = solverSteps[selectedStep];
  const progress = solverSteps.length > 0
    ? Math.round(((selectedStep + 1) / solverSteps.length) * 100)
    : 0;
  const eliminatedValues = currentStep?.domainBefore?.filter(
    (value) => !currentStep.domainAfter?.includes(value)
  ) ?? [];

  function newPuzzle() {
    setLoading(true);
    setError("");
    setSolverSteps([]);
    setStepsOpen(false);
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
    setSolverSteps([]);
    setStepsOpen(false);
    setRound((r) => r + 1);
  }

  function solveBoard() {
    // In play mode, solve the original puzzle (your own entries could lead to a dead end)
    const input = mode === "play" ? puzzle : setupBoard;
    setSolving(true);
    setError("");
    setSolverSteps([]);
    setStepsOpen(false);
    solvePuzzle(input)
      .then(({ board: solution, steps }) => {
        setBoard(solution);
        setSolverSteps(steps);
        setSelectedStep(0);
        setStepsOpen(true);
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
          onClick={() => {
            setMode("play");
            setSolverSteps([]);
            setStepsOpen(false);
          }}
        >
          Play
        </button>
        <button
          className={mode === "setup" ? "tab active" : "tab"}
          onClick={() => {
            setMode("setup");
            setSolverSteps([]);
            setStepsOpen(false);
          }}
        >
          Setup
        </button>
      </div>

      <div className={`game-layout${solverSteps.length > 0 ? " has-walkthrough" : ""}`}>
        <div className="game-board-column">
          {showLoading ? (
            <p className="loading">Generating puzzle…</p>
          ) : (
            <Board
              key={`${mode}-${round}`}
              board={board}
              givens={givens}
              onBoardChange={(nextBoard) => {
                setBoard(nextBoard);
                setSolverSteps([]);
                setStepsOpen(false);
              }}
              focusedCell={stepsOpen ? currentStep?.cellIndex : null}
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
        </div>

        {solverSteps.length > 0 && (
          <section className="walkthrough" aria-label="Solver walkthrough">
          <button
            className="walkthrough-toggle"
            type="button"
            aria-expanded={stepsOpen}
            onClick={() => setStepsOpen((open) => !open)}
          >
            <span className="walkthrough-toggle-icon" aria-hidden="true">
              {stepsOpen ? "−" : "+"}
            </span>
            <span className="walkthrough-toggle-text">
              <strong>{stepsOpen ? "Hide solve steps" : "Show solve steps"}</strong>
              <small>{solverSteps.length} steps · AC-3 arc consistency + backtracking</small>
            </span>
            <span className="walkthrough-toggle-chevron" aria-hidden="true">
              {stepsOpen ? "⌃" : "⌄"}
            </span>
          </button>

          {stepsOpen && currentStep && (
            <div className="walkthrough-content">
              <div className="walkthrough-progress">
                <div className="walkthrough-progress-heading">
                  <span>Solver trace</span>
                  <span>{selectedStep + 1} <span className="muted">/ {solverSteps.length}</span></span>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label="Solver trace progress"
                  aria-valuemin={0}
                  aria-valuemax={solverSteps.length}
                  aria-valuenow={selectedStep + 1}
                >
                  <span style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="step-navigator">
                <button
                  type="button"
                  aria-label="Previous step"
                  disabled={selectedStep === 0}
                  onClick={() => setSelectedStep((step) => Math.max(step - 1, 0))}
                >
                  ←
                </button>
                <span>Step {currentStep.sequence}</span>
                <button
                  type="button"
                  aria-label="Next step"
                  disabled={selectedStep === solverSteps.length - 1}
                  onClick={() =>
                    setSelectedStep((step) => Math.min(step + 1, solverSteps.length - 1))
                  }
                >
                  →
                </button>
              </div>

              <div className="step-card" aria-live="polite">
                <div className="step-card-heading">
                  <span className={`step-kind step-kind-${currentStep.type}`}>
                    {currentStep.type.replace("-", " ")}
                  </span>
                  {currentStep.cellIndex !== null && (
                    <span className="step-cell">
                      R{Math.floor(currentStep.cellIndex / 9) + 1}
                      C{(currentStep.cellIndex % 9) + 1}
                    </span>
                  )}
                </div>
                <p>{currentStep.message}</p>

                {currentStep.domainBefore && currentStep.domainAfter && (
                  <div className="domain-visual" aria-label="Candidate domain changes">
                    <div className="domain-group">
                      <span className="domain-label">Before</span>
                      <div className="domain-values">
                        {currentStep.domainBefore.map((value) => (
                          <span
                            className={`candidate ${
                              eliminatedValues.includes(value) ? "candidate-removed" : "candidate-kept"
                            }`}
                            key={`before-${value}`}
                          >
                            {value}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className="domain-arrow" aria-hidden="true">→</span>
                    <div className="domain-group">
                      <span className="domain-label">After</span>
                      <div className="domain-values">
                        {currentStep.domainAfter.map((value) => (
                          <span className="candidate candidate-kept" key={`after-${value}`}>
                            {value}
                          </span>
                        ))}
                        {currentStep.domainAfter.length === 0 && (
                          <span className="empty-domain">No candidates</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="step-timeline" aria-label="Choose a solver step">
                {solverSteps.map((step, index) => (
                  <button
                    className={`timeline-step${index === selectedStep ? " active" : ""}`}
                    key={step.sequence}
                    type="button"
                    aria-label={`Step ${step.sequence}: ${step.type}`}
                    aria-current={index === selectedStep ? "step" : undefined}
                    onClick={() => setSelectedStep(index)}
                  >
                    <span className={`timeline-dot timeline-dot-${step.type}`} />
                    <span className="timeline-label">{step.type.replace("-", " ")}</span>
                    {step.cellIndex !== null && (
                      <span className="timeline-cell">
                        R{Math.floor(step.cellIndex / 9) + 1}C{(step.cellIndex % 9) + 1}
                      </span>
                    )}
                    <span className="timeline-number">{step.sequence}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          </section>
        )}
      </div>

      {error && <p className="error">{error}</p>}
      {solved && <p className="success">Solved!</p>}
    </main>
  );
}