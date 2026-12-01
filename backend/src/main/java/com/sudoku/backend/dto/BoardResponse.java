package com.sudoku.backend.dto;

import java.util.List;

import lombok.Data;

@Data
public class BoardResponse {

    private int[] board;
    private List<SolverStep> steps;

    public BoardResponse(int[] board){
        this(board, List.of());
    }

    public BoardResponse(int[] board, List<SolverStep> steps){
        this.board = board;
        this.steps = List.copyOf(steps);
    }
}
