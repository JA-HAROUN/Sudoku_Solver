package com.sudoku.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sudoku.backend.dto.BoardDTO;
import com.sudoku.backend.dto.BoardResponse;
import com.sudoku.backend.dto.DifficultyDTO;
import com.sudoku.backend.enums.Difficulty;
import com.sudoku.backend.exceptions.UnsolvableBoardException;
import com.sudoku.backend.solver.BoardInitializer;
import com.sudoku.backend.solver.BoardSolver;

@RestController
@RequestMapping("/sudoku")
public class BoardSolverController {
    
    @PostMapping("/generate")
    public ResponseEntity<BoardResponse> generateController(@RequestBody DifficultyDTO difficulty){
        
        BoardInitializer initializer = new BoardInitializer();

        return ResponseEntity.ok(new BoardResponse(initializer.initializeBoard(Difficulty.fromValue(difficulty.getDifficulty()))));
    }

    @PostMapping("/solve")
    public ResponseEntity<BoardResponse> solveController(@RequestBody BoardDTO board){

        int[] sudokuBoard = board.getBoard();

        if(sudokuBoard == null || sudokuBoard.length != 81 || !(new BoardInitializer().validateBoard(board.getBoard())))
            throw new UnsolvableBoardException("Sudoku Board is unsolvable for this assignment");

        BoardSolver solver = new BoardSolver(sudokuBoard);

        if(!solver.solve())
            throw new UnsolvableBoardException("Sudoku Board is unsolvable for this assignment");

        return ResponseEntity.ok(new BoardResponse(solver.getBoard(), solver.getSteps()));
    }
}
