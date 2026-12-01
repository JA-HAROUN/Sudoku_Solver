package com.sudoku.backend.solver;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Queue;

import com.sudoku.backend.dto.SolverStep;

import lombok.Getter;

@Getter 
public class BoardSolver {
    
    record Arc(int i, int j) {};

    private int[] board;
    private List<Integer> [] domains;

    private List<Integer> neighbours[];
    private final List<SolverStep> steps = new ArrayList<>();

    public BoardSolver(int[] mat) {
        this.board = new int[81];
        this.domains = (List<Integer>[]) new List[81];
        this.neighbours = (List<Integer>[]) new List[81];

        for (int i = 0; i < 81; i++) {
            this.domains[i] = new ArrayList<>();
            this.neighbours[i] = new ArrayList<>();
        }

        int curr = 0;
        for(int i = 0; i < 81; i++) {
            if(mat[i] != 0)
                this.domains[curr].add(mat[i]);
            else
                for (int k = 1; k <= 9; k++) 
                    this.domains[curr].add(k);

            this.board[curr++] = mat[i];
        }

        this.fillNeighbours();
    }

    public boolean solve(){
        addStep("initialization", "Initialized domains from the puzzle clues; each empty cell starts with candidates 1 through 9.", null, null, null);
        if(!ac3()) {
            addStep("result", "The puzzle has no solution because arc consistency emptied a domain.", null, null, null);
            return false;
        }

        boolean solved = backtrack();
        addStep("result", solved ? "The puzzle is solved; every cell has one value." : "The puzzle has no valid solution.", null, null, null);
        return solved;
    }

    private boolean backtrack(){
        // MRV
        int mrv = -1;
        for (int i = 0; i < 81; i++) {
            if(this.domains[i].size() > 1 && (mrv == -1 || this.domains[mrv].size() > this.domains[i].size())){
                mrv = i;
            }
        }

        // All are singletons
        if(mrv == -1){
            for(int i = 0; i < 81; i++)
                this.board[i] = this.domains[i].get(0);
            
            return true;
        }

        // --- BACKTRACKING ---
        List<Integer>[] backtracked = copyDomains(this.domains); 

        for (int val: backtracked[mrv]) {
            List<Integer> domainBefore = new ArrayList<>(this.domains[mrv]);
            this.domains[mrv] = new ArrayList<>(List.of(val));  // pick choice
            addStep("guess", "Try " + val + " in " + cellName(mrv) + " (minimum-remaining-values choice).",
                    mrv, domainBefore, this.domains[mrv]);
            if(this.ac3() && this.backtrack()) return true;     // step
            addStep("backtrack", "The guess " + val + " for " + cellName(mrv)
                    + " led to a dead end; restore its previous domain and try the next candidate.",
                    mrv, this.domains[mrv], backtracked[mrv]);
            this.domains = copyDomains(backtracked);            // undo choice
        }
        
        return false;
    }

    private List<Integer>[] copyDomains(List<Integer>[] toBeCopied){
        List<Integer>[] copy= (List<Integer>[]) new List[81];

        for (int i = 0; i < 81; i++)
            copy[i] = new ArrayList<>(toBeCopied[i]);

        return copy;
    }

    private boolean ac3(){
        Queue<Arc> arcs = new ArrayDeque<>();

        // fill queue
        for (int i = 0; i < 81; i++)
            for(int neighbour: neighbours[i])
                arcs.add(new Arc(i, neighbour));

        while(!arcs.isEmpty()){
            Arc a = arcs.poll();
            if(revise(a.i, a.j)){
                if(this.domains[a.i].isEmpty()) {
                    addStep("contradiction", "No candidates remain for " + cellName(a.i) + ".",
                            a.i, this.domains[a.i], this.domains[a.i]);
                    return false;
                }
                for (int k: neighbours[a.i]) {
                    if(k != a.j)
                        arcs.add(new Arc(k, a.i));
                }
            }
        }

        return true;
    }

    private boolean revise(int i, int j){
        boolean revised = false;
        List<Integer> domainBefore = new ArrayList<>(domains[i]);

        Iterator<Integer> it = domains[i].iterator();
        while(it.hasNext()){
            int vali = it.next();

            boolean nothingSatisfy = true;
            for(int valj: this.domains[j]){
                if(vali != valj){
                    nothingSatisfy = false;
                    break;
                }
            }

            if(nothingSatisfy){
                it.remove();
                revised = true;
            }
        }

        if (revised) {
            addStep("arc-consistency", "Arc consistency revised " + cellName(i) + " against "
                    + cellName(j) + " (the cells must differ). Candidates changed from "
                    + domainBefore + " to " + domains[i] + ".",
                    i, domainBefore, domains[i]);
        }

        return revised;
    }

    private void addStep(String type, String message, Integer cellIndex,
            List<Integer> domainBefore, List<Integer> domainAfter) {
        steps.add(new SolverStep(steps.size() + 1, type, message, cellIndex, domainBefore, domainAfter));
    }

    private String cellName(int index) {
        return "row " + (index / 9 + 1) + ", column " + (index % 9 + 1);
    }

    private void fillNeighbours(){
        for(int i = 0; i < 81; i++)
            for(int j = 0; j < 81; j++) 
                if(isConflicting(i, j))
                    neighbours[i].add(j);
    }

    private boolean isConflicting(int i, int j){

        int r1 = i/9;
        int c1 = i%9;

        int r2 = j/9;
        int c2 = j%9;

        if(r1 == r2 && c1 == c2) return false;          // same cell (no conflict)

        return ((r1 == r2 )||                           // same row
                (c1 == c2) ||                           // same column
                ((r1/3 == r2/3) && (c1/3 == c2/3)));    // same sub grid
    }

    private boolean isBoardFull(){
        for (int i = 0; i < 81; i++) 
            if(this.board[i] == 0)
                return false;
        
        return true;
    }
}
