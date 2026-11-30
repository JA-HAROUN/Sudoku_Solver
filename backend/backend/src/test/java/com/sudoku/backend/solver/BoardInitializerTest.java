package com.sudoku.backend.solver;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

import com.sudoku.backend.enums.Difficulty;

@Timeout(10) // fails instead of hanging forever
public class BoardInitializerTest {

    private static final int[] SOLVED = {
            5, 3, 4, 6, 7, 8, 9, 1, 2,
            6, 7, 2, 1, 9, 5, 3, 4, 8,
            1, 9, 8, 3, 4, 2, 5, 6, 7,
            8, 5, 9, 7, 6, 1, 4, 2, 3,
            4, 2, 6, 8, 5, 3, 7, 9, 1,
            7, 1, 3, 9, 2, 4, 8, 5, 6,
            9, 6, 1, 5, 3, 7, 2, 8, 4,
            2, 8, 7, 4, 1, 9, 6, 3, 5,
            3, 4, 5, 2, 8, 6, 1, 7, 9
    };

    private BoardInitializer init;

    @BeforeEach
    void setUp() {
        init = new BoardInitializer();
    }

    // ---------------- initializeBoard ----------------

    @Test
    void initializeBoard_hasLength81() {
        for (Difficulty d : Difficulty.values()) {
            assertEquals(81, init.initializeBoard(d).length);
        }
    }

    @Test
    void initializeBoard_valuesAreBetween0And9() {
        for (Difficulty d : Difficulty.values()) {
            for (int v : init.initializeBoard(d)) {
                assertTrue(v >= 0 && v <= 9);
            }
        }
    }

    @Test
    void initializeBoard_removesCorrectNumberOfCells() {
        for (Difficulty d : Difficulty.values()) {
            int[] board = init.initializeBoard(d);
            int zeros = 0;
            for (int v : board) {
                if (v == 0)
                    zeros++;
            }
            assertEquals(Difficulty.converter(d), zeros);
        }
    }

    @Test
    void initializeBoard_hasNoDuplicatesInRowsColumnsOrBoxes() {
        for (Difficulty d : Difficulty.values()) {
            assertTrue(hasNoConflicts(init.initializeBoard(d)));
        }
    }

    // ---------------- validateBoard ----------------

    @Test
    void validateBoard_validFullBoard_returnsTrue() {
        assertTrue(init.validateBoard(SOLVED.clone()));
    }

    @Test
    void validateBoard_emptyBoard_returnsTrue() {
        assertTrue(init.validateBoard(new int[81]));
    }

    @Test
    void validateBoard_boardWithBlanks_returnsTrue() {
        int[] board = SOLVED.clone();
        board[0] = 0;
        board[40] = 0;
        board[80] = 0;
        assertTrue(init.validateBoard(board));
    }

    @Test
    void validateBoard_duplicateInRow_returnsFalse() {
        int[] board = new int[81];
        board[0] = 5;
        board[8] = 5;
        assertFalse(init.validateBoard(board));
    }

    @Test
    void validateBoard_duplicateInColumn_returnsFalse() {
        int[] board = new int[81];
        board[0] = 7;
        board[72] = 7;
        assertFalse(init.validateBoard(board));
    }

    @Test
    void validateBoard_duplicateInBox_returnsFalse() {
        int[] board = new int[81];
        board[0] = 3;
        board[10] = 3;
        assertFalse(init.validateBoard(board));
    }

    // ---------------- helpers ----------------

    private static boolean hasNoConflicts(int[] b) {
        for (int i = 0; i < 9; i++) {
            int[] row = new int[9];
            int[] col = new int[9];
            int[] box = new int[9];
            for (int j = 0; j < 9; j++) {
                row[j] = b[i * 9 + j];
                col[j] = b[j * 9 + i];
                box[j] = b[((i / 3) * 3 + j / 3) * 9 + (i % 3) * 3 + j % 3];
            }
            if (hasDuplicate(row) || hasDuplicate(col) || hasDuplicate(box))
                return false;
        }
        return true;
    }

    private static boolean hasDuplicate(int[] group) {
        boolean[] seen = new boolean[10];
        for (int v : group) {
            if (v == 0)
                continue;
            if (seen[v])
                return true;
            seen[v] = true;
        }
        return false;
    }
}