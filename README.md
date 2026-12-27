# Sudoku Solver (CSP: AC-3 + Backtracking)

A full-stack interactive Sudoku web application and **Constraint Satisfaction Problem (CSP)** solver. It generates puzzles across multiple difficulty levels, validates moves in real time, and solves any valid 9×9 Sudoku board using **AC-3 (Arc Consistency)** combined with **Backtracking Search (MRV heuristic)**—complete with an interactive step-by-step solver trace visualizer.

---

## Preview

### Play & Setup Modes
![Sudoku Play Mode](docs/image.png)

### Solved Board & Interactive Solver Walkthrough
![Sudoku Solver Walkthrough](docs/image%20copy.png)

---

## Features

- **Play & Setup Modes**
  - **Play Mode:** Generate valid Sudoku puzzles across three difficulty levels—**Easy** (45 clues), **Medium** (36 clues), and **Hard** (27 clues)—with locked initial clues and completion detection.
  - **Setup Mode:** Input any custom 9×9 Sudoku board to validate and solve.
- **CSP Solver Engine**
  - Models Sudoku as an 81-variable CSP with domains `{1..9}` and binary inequality constraints across rows, columns, and 3×3 subgrids.
  - Applies **AC-3 arc consistency** to prune invalid candidates iteratively.
  - Falls back to **Backtracking Search** with the **Minimum Remaining Values (MRV)** heuristic and interleaved AC-3 propagation when domains are not yet singletons.
- **Interactive Solver Walkthrough Visualizer**
  - Inspect every step of the solving process (`initialization`, `arc-consistency`, `guess`, `backtrack`, `contradiction`, `result`).
  - Step forward/backward or jump via the timeline, highlight the active cell directly on the board, and inspect **Before → After** candidate domain changes.
- **Real-Time Play Assistance**
  - Instant client-side constraint checking prevents conflicting row, column, or 3×3 box entries and flashes conflicting cells.
  - Hovering over any filled cell highlights matching digits and their covered rows and columns.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 25, Spring Boot 4.2 (Web MVC), Maven, Lombok, JUnit 5 |
| **Frontend** | React 19, TypeScript, Vite 8, CSS |

---

## Architecture & Project Structure

```text
Sudoku_Solver/
├── backend/                          # Spring Boot REST API & CSP solver
│   ├── src/main/java/com/sudoku/backend/
│   │   ├── controller/               # REST endpoints (/sudoku/generate, /sudoku/solve)
│   │   ├── solver/
│   │   │   ├── BoardSolver.java      # AC-3 + MRV Backtracking solver & step recorder
│   │   │   └── BoardInitializer.java # Random valid board generator & validator
│   │   ├── dto/                      # Request/response models & SolverStep
│   │   ├── enums/                    # Difficulty levels (easy, medium, hard)
│   │   └── exceptions/               # GlobalExceptionHandler & UnsolvableBoardException
│   └── src/test/java/                # Unit tests for solver and board initializer
└── frontend/                         # React + TypeScript + Vite client
    ├── src/
    │   ├── App.tsx                   # Play/Setup modes & solver walkthrough UI
    │   ├── Board.tsx                 # 9×9 grid, conflict flashing, hover highlights
    │   ├── Cell.tsx                  # Individual cell input & visual states
    │   ├── apiService.ts             # Backend API client
    │   └── sudoku.ts                 # Live client-side move validation
    └── vite.config.js                # Dev server proxy (/sudoku -> localhost:8080)
```

---

## Getting Started

### Prerequisites

- **Java 25+** (or compatible JDK matching `pom.xml`)
- **Node.js 20+** and **npm**

### 1. Clone the Repository

```bash
git clone https://github.com/JA-HAROUN/Sudoku_Solver.git
cd Sudoku_Solver
```

### 2. Run the Backend

```bash
cd backend
./mvnw spring-boot:run
```

> On Windows, use `mvnw.cmd spring-boot:run`.

The backend API will start on `http://localhost:8080`.

### 3. Run the Frontend

Open a new terminal window:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). Vite automatically proxies `/sudoku/*` requests to `http://localhost:8080`.

### 4. Run Tests

```bash
cd backend
./mvnw test
```

---

## API Reference

All endpoints are served under `/sudoku`. Boards are represented as a flat 81-element integer array (row-major order), where `0` represents an empty cell.

### Generate a Puzzle

`POST /sudoku/generate`

**Request Body:**
```json
{
  "difficulty": "medium"
}
```
*Accepted values:* `"easy"`, `"medium"`, `"hard"`

**Response (`200 OK`):**
```json
{
  "board": [5, 3, 0, 0, 7, 0, "... 81 integers total"],
  "steps": null
}
```

### Solve a Puzzle

`POST /sudoku/solve`

**Request Body:**
```json
{
  "board": [5, 3, 0, 0, 7, 0, "... 81 integers total"]
}
```

**Response (`200 OK`):**
```json
{
  "board": [5, 3, 4, 6, 7, 8, "... 81 integers total"],
  "steps": [
    {
      "sequence": 1,
      "type": "initialization",
      "message": "Initialized domains from the puzzle clues; each empty cell starts with candidates 1 through 9.",
      "cellIndex": null,
      "domainBefore": null,
      "domainAfter": null
    },
    {
      "sequence": 2,
      "type": "arc-consistency",
      "message": "Arc consistency revised row 1, column 3 against row 1, column 1 (the cells must differ). Candidates changed from [1, 2, 3, 4, 5, 6, 7, 8, 9] to [1, 2, 3, 4, 6, 7, 8, 9].",
      "cellIndex": 2,
      "domainBefore": [1, 2, 3, 4, 5, 6, 7, 8, 9],
      "domainAfter": [1, 2, 3, 4, 6, 7, 8, 9]
    }
  ]
}
```

Returns `400 Bad Request` with an error message if the board is malformed, violates Sudoku constraints, or has no valid solution.

---

## How the Solver Works

1. **Domain Initialization:** Fixed clues start with a singleton domain `{value}`; empty cells start with `{1, 2, 3, 4, 5, 6, 7, 8, 9}`.
2. **Arc Consistency (AC-3):** All directed arcs `(Xi, Xj)` between neighboring cells (same row, column, or 3×3 box) are queued. Whenever revising `Xi` against `Xj` shrinks `Xi`'s domain, all neighbors `Xk` (`k ≠ j`) are re-queued. If any domain becomes empty, a contradiction is detected immediately.
3. **Backtracking with MRV:** If unsolved cells remain after AC-3, the solver selects the unassigned cell with the **fewest remaining candidates (MRV)**, tries each value in its domain, re-runs AC-3 to propagate constraints, and backtracks cleanly on contradictions until a valid solution is found.

---

## Contributors

- [Youssef Atef](https://github.com/JA-HAROUN) (`JA-HAROUN`)
- [Ahmed Elmansy](https://github.com/AhmedElmansy2004) (`AhmedElmansy2004`)

---

## License

This project is licensed under the terms of the [LICENSE](LICENSE) file.
