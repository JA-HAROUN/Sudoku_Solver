package com.sudoku.backend.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor 
public enum Difficulty {
    EASY("easy"),
    MEDIUM("medium"),
    HARD("hard");

    @JsonValue 
    private final String value;

    @JsonCreator 
    public static Difficulty fromValue(String input) {
        if (input == null) {
            return null;
        }
        for (Difficulty difficulty : Difficulty.values()) {
            if (difficulty.value.equals(input.toLowerCase())) {
                return difficulty;
            }
        }
        throw new IllegalArgumentException("Unexpected value: " + input);
    }

    /**
     * Converts a difficulty level to the number of cells to remove.
     * @param difficulty The difficulty level
     * @return The number of cells to remove
     */
    public static int converter(Difficulty difficulty) {
        switch (difficulty) {
            case EASY:
                return 36;
            case MEDIUM:
                return 45;
            case HARD:
                return 54;
            default:
                throw new IllegalArgumentException("Unexpected difficulty: " + difficulty);
        }
    }

}
