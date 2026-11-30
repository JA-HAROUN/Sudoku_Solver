package com.sudoku.backend.exceptions;

public class UnsolvableBoardException extends RuntimeException{
    public UnsolvableBoardException(String message) {
        super(message);
    }
}
