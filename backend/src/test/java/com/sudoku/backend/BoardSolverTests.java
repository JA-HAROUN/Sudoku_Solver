package com.sudoku.backend;

import org.junit.jupiter.api.Test;

import com.sudoku.backend.solver.BoardSolver;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

public class BoardSolverTests {

    private static final String PUZZLE =
            "53..7...." +
            "6..195..." +
            ".98....6." +
            "8...6...3" +
            "4..8.3..1" +
            "7...2...6" +
            ".6....28." +
            "...419..5" +
            "....8..79";

    private static final String SOLUTION =
            "534678912" +
            "672195348" +
            "198342567" +
            "859761423" +
            "426853791" +
            "713924856" +
            "961537284" +
            "287419635" +
            "345286179";

    private static int[] parse(String s) {
        int[] mat = new int[81];
        for (int i = 0; i < 81; i++) {
            char c = s.charAt(i);
            mat[i] = (c == '.') ? 0 : c - '0';
        }
        return mat;
    }

    private static int[] emptyBoard() {
        return new int[81];
    }

    // cell 8 can only be 9, but column 8 already has a 9
    private static int[] noCompletionBoard() {
        int[] mat = emptyBoard();
        for (int c = 0; c < 8; c++) mat[c] = c + 1;
        mat[17] = 9;
        return mat;
    }

    // ---------- constructor ----------

    @Test
    void emptyCellGetsFullDomain() {
        BoardSolver solver = new BoardSolver(parse(PUZZLE));
        assertEquals(List.of(1, 2, 3, 4, 5, 6, 7, 8, 9), solver.getDomains()[2]);
    }

    @Test
    void givenCellGetsSingletonDomain() {
        BoardSolver solver = new BoardSolver(parse(PUZZLE));
        assertEquals(List.of(5), solver.getDomains()[0]);
        assertEquals(List.of(3), solver.getDomains()[1]);
    }

    @Test
    void constructorCopiesInputIntoBoard() {
        int[] mat = parse(PUZZLE);
        BoardSolver solver = new BoardSolver(mat);
        assertArrayEquals(mat, solver.getBoard());
        assertNotSame(mat, solver.getBoard());
    }

    @Test
    void solvingDoesNotMutateTheInputArray() {
        int[] mat = parse(PUZZLE);
        int[] snapshot = mat.clone();
        new BoardSolver(mat).solve();
        assertArrayEquals(snapshot, mat);
    }

    // ---------- neighbours ----------

    @Test
    void everyCellHasTwentyNeighbours() {
        BoardSolver solver = new BoardSolver(emptyBoard());
        for (int i = 0; i < 81; i++)
            assertEquals(20, solver.getNeighbours()[i].size(), "cell " + i);
    }

    @Test
    void cellIsNeverItsOwnNeighbour() {
        BoardSolver solver = new BoardSolver(emptyBoard());
        for (int i = 0; i < 81; i++)
            assertFalse(solver.getNeighbours()[i].contains(i));
    }

    @Test
    void neighbourRelationIsSymmetric() {
        BoardSolver solver = new BoardSolver(emptyBoard());
        for (int i = 0; i < 81; i++)
            for (int j : solver.getNeighbours()[i])
                assertTrue(solver.getNeighbours()[j].contains(i), i + " <-> " + j);
    }

    @Test
    void cornerCellNeighboursAreRowColumnAndBox() {
        BoardSolver solver = new BoardSolver(emptyBoard());
        List<Integer> n = solver.getNeighbours()[0];
        assertTrue(n.contains(8));    // same row
        assertTrue(n.contains(72));   // same column
        assertTrue(n.contains(20));   // same box
        assertFalse(n.contains(30));  // unrelated
    }

    // ---------- solve: valid boards ----------

    @Test
    void solvesKnownPuzzle() {
        BoardSolver solver = new BoardSolver(parse(PUZZLE));
        assertTrue(solver.solve());
        assertArrayEquals(parse(SOLUTION), solver.getBoard());
    }

    @Test
    void solveTraceIncludesArcConsistencyDomainChanges() {
        BoardSolver solver = new BoardSolver(parse(PUZZLE));

        assertTrue(solver.solve());
        assertFalse(solver.getSteps().isEmpty());
        assertEquals("initialization", solver.getSteps().get(0).type());
        assertTrue(solver.getSteps().stream().anyMatch(step ->
                step.type().equals("arc-consistency")
                        && step.domainBefore().size() > step.domainAfter().size()));
        assertEquals("result", solver.getSteps().get(solver.getSteps().size() - 1).type());
    }

    @Test
    void solvedBoardKeepsOriginalGivens() {
        int[] puzzle = parse(PUZZLE);
        BoardSolver solver = new BoardSolver(puzzle);
        assertTrue(solver.solve());

        for (int i = 0; i < 81; i++)
            if (puzzle[i] != 0)
                assertEquals(puzzle[i], solver.getBoard()[i], "cell " + i);
    }

    @Test
    void solvedBoardHasNoConflicts() {
        BoardSolver solver = new BoardSolver(parse(PUZZLE));
        assertTrue(solver.solve());

        for (int i = 0; i < 81; i++)
            for (int j : solver.getNeighbours()[i])
                assertNotEquals(solver.getBoard()[i], solver.getBoard()[j],
                        "cells " + i + " and " + j);
    }

    @Test
    void solvesEmptyBoard() {
        BoardSolver solver = new BoardSolver(emptyBoard());
        assertTrue(solver.solve());

        for (int i = 0; i < 81; i++)
            assertTrue(solver.getBoard()[i] >= 1 && solver.getBoard()[i] <= 9, "cell " + i);

        for (int i = 0; i < 81; i++)
            for (int j : solver.getNeighbours()[i])
                assertNotEquals(solver.getBoard()[i], solver.getBoard()[j]);
    }

    @Test
    void solvesAlreadyCompleteBoard() {
        BoardSolver solver = new BoardSolver(parse(SOLUTION));
        assertTrue(solver.solve());
        assertArrayEquals(parse(SOLUTION), solver.getBoard());
    }

    @Test
    void solvedDomainsAreAllSingletons() {
        BoardSolver solver = new BoardSolver(parse(PUZZLE));
        assertTrue(solver.solve());

        for (int i = 0; i < 81; i++)
            assertEquals(1, solver.getDomains()[i].size(), "cell " + i);
    }

    // ---------- solve: invalid boards ----------

    @Test
    void rejectsDuplicateInRow() {
        int[] mat = emptyBoard();
        mat[0] = 5;
        mat[8] = 5;
        assertFalse(new BoardSolver(mat).solve());
    }

    @Test
    void rejectsDuplicateInColumn() {
        int[] mat = emptyBoard();
        mat[0] = 5;
        mat[72] = 5;
        assertFalse(new BoardSolver(mat).solve());
    }

    @Test
    void rejectsDuplicateInBox() {
        int[] mat = emptyBoard();
        mat[0] = 7;
        mat[20] = 7;
        assertFalse(new BoardSolver(mat).solve());
    }

    @Test
    void rejectsCompleteButInvalidBoard() {
        int[] mat = parse(SOLUTION);
        mat[0] = mat[1]; // duplicate in first row
        assertFalse(new BoardSolver(mat).solve());
    }

    @Test
    void rejectsPuzzleWithNoValidCompletion() {
        assertFalse(new BoardSolver(noCompletionBoard()).solve());
    }

    @Test
    void failedSolveLeavesBoardUnsolved() {
        BoardSolver solver = new BoardSolver(noCompletionBoard());
        solver.solve();
        assertEquals(0, solver.getBoard()[8]);
    }
}