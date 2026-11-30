package com.sudoku.backend;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Queue;

public class BoardSolver {
    
    public record Arc(int i, int j) {};

    private int[] board;
    public List<Integer> [] domains;

    public List<Integer> neighbours[];

    public BoardSolver(int[][] mat) {
        this.board = new int[81];
        this.domains = (List<Integer>[]) new List[81];
        this.neighbours = (List<Integer>[]) new List[81];

        for (int i = 0; i < 81; i++) {
            this.domains[i] = new ArrayList<>();
            this.neighbours[i] = new ArrayList<>();
        }

        int curr = 0;
        for(int i = 0; i < 9; i++) {
            for (int j = 0; j < 9; j++) {
                if(mat[i][j] != 0)
                    this.domains[curr].add(mat[i][j]);
                else
                    for (int k = 1; k <= 9; k++) 
                        this.domains[curr].add(k);

                this.board[curr++] = mat[i][j];
            }
        }

        this.fillNeighbours();
    }

    boolean solve(){

        if(!ac3()) return false;
        return backtrack();
    }

    boolean backtrack(){
        // MRV
        int mrv = -1;
        for (int i = 0; i < 81; i++) {
            if(this.domains[i].size() > 1 && (mrv == -1 || this.domains[mrv].size() > this.domains[i].size())){
                mrv = i;
            }
        }

        // All are singltons
        if(mrv == -1){
            for(int i = 0; i < 81; i++)
                this.board[i] = this.domains[i].get(0);
            
            return true;
        }

        // --- BACKTRACKING ---
        List<Integer>[] backtracked = copyDomains(this.domains); 

        for (int val: backtracked[mrv]) {
            this.domains[mrv] = new ArrayList<>(List.of(val));  // pick choice
            if(this.ac3() && this.backtrack()) return true;     // step
            this.domains = copyDomains(backtracked);            // undo choice
        }
        
        return false;
    }

    List<Integer>[] copyDomains(List<Integer>[] toBeCopied){
        List<Integer>[] copy= (List<Integer>[]) new List[81];

        for (int i = 0; i < 81; i++)
            copy[i] = new ArrayList<>(toBeCopied[i]);

        return copy;
    }

    boolean ac3(){
        Queue<Arc> arcs = new ArrayDeque<>();

        // fill queue
        for (int i = 0; i < 81; i++)
            for(int neighbour: neighbours[i])
                arcs.add(new Arc(i, neighbour));

        while(!arcs.isEmpty()){
            Arc a = arcs.poll();
            if(revise(a.i, a.j)){
                if(this.domains[a.i].isEmpty()) 
                    return false;
                for (int k: neighbours[a.i]) {
                    if(k != a.j)
                        arcs.add(new Arc(k, a.i));
                }
            }
        }

        return true;
    }

    boolean revise(int i, int j){
        boolean revised = false;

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

        return revised;
    }

    void fillNeighbours(){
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
