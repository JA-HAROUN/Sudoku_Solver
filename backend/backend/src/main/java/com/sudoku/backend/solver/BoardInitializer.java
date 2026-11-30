package com.sudoku.backend.solver;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;

import com.sudoku.backend.enums.Difficulty;

/**
 * This class is responsible for:
 * 1. initializing the Sudoku board.
 * 2. validating the Sudoku board.
 */
public class BoardInitializer {

    ArrayList<Integer> numbers = new ArrayList<>(Arrays.asList(1, 2, 3, 4, 5, 6, 7, 8, 9));

    /**
     * Validates the Sudoku board.
     * 
     * @param board The board to validate
     * @return true if the board is valid, false otherwise
     */
    public boolean validateBoard(int[] board) {
        for (int i = 0; i < board.length; i++) {
            int value = board[i];
            if (value == 0)
                continue;
            board[i] = 0;
            boolean ok = validMove(board, i, value);
            board[i] = value;
            if (!ok)
                return false;
        }
        return true;
    }

    /**
     * Initializes the Sudoku board.
     * 
     * @param difficulty The difficulty level of the board
     * @return The initialized board
     */
    public int[] initializeBoard(Difficulty difficulty) {
        int[] board = new int[81];
        fill(board, 0);
        removeSomeFields(board, difficulty);
        return board;
    }

    /**
     * Fills the board with a valid solution.
     * 
     * @param board The board to fill
     * @param index The index of the current cell
     * @return true if the board is filled successfully, false otherwise
     */
    private boolean fill(int[] board, int index) {

        if (index == board.length) {
            return true;
        }

        ArrayList<Integer> cellNumbers = new ArrayList<>(numbers);
        Collections.shuffle(cellNumbers);

        for (int number : cellNumbers) {
            if (!validMove(board, index, number))
                continue;

            board[index] = number;
            if (fill(board, index + 1)) {
                return true;
            }
            board[index] = 0;
        }

        return false;

    }

    /**
     * Checks if a move is valid.
     * 
     * @param board The Sudoku board
     * @param index The index of the cell to check
     * @param value The value to check
     * @return true if the move is valid, false otherwise
     */
    private boolean validMove(int[] board, int index, int value) {

        int row = index / 9;
        int col = index % 9;
        int box = (row / 3) * 3 + (col / 3);

        for (int i = 0; i < board.length; i++) {
            if (i == index || board[i] != value)
                continue;

            int otherRow = i / 9;
            int otherCol = i % 9;
            int otherBox = (otherRow / 3) * 3 + (otherCol / 3);

            if (otherRow == row || otherCol == col || otherBox == box) {
                return false;
            }

        }

        return true;
    }

    /**
     * Removes some fields from the board.
     * 
     * @param board      The Sudoku board
     * @param difficulty The difficulty level
     */
    private void removeSomeFields(int[] board, Difficulty difficulty) {
        int cellsToRemove = Difficulty.converter(difficulty);

        while (cellsToRemove > 0) {
            int index = (int) (Math.random() * 81);
            if (board[index] != 0) {
                board[index] = 0;
                cellsToRemove--;
            }
        }
    }

}
