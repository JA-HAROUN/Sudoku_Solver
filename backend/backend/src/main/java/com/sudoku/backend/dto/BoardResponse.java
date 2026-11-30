package com.sudoku.backend.dto;

import lombok.Data;

@Data
public class BoardResponse {

    private int[] board;

    public BoardResponse(int[] board){
        this.board = board;
    }
}
