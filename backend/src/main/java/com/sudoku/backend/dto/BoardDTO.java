package com.sudoku.backend.dto;

import lombok.Data;

@Data 
public class BoardDTO {

    /**
     * The Sudoku board to check validity
     */
    private int[] board;

}
