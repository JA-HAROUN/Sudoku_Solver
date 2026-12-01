package com.sudoku.backend.dto;

import java.util.List;

public record SolverStep(
        int sequence,
        String type,
        String message,
        Integer cellIndex,
        List<Integer> domainBefore,
        List<Integer> domainAfter) {

    public SolverStep {
        domainBefore = domainBefore == null ? null : List.copyOf(domainBefore);
        domainAfter = domainAfter == null ? null : List.copyOf(domainAfter);
    }
}
