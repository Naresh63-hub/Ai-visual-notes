package com.visualnotes.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class AlgorithmStepDto {
    private int stepNumber;
    private String instruction;
    private String action;
    private String codeSnippet;
    private String note;
    private String explanation;

    public AlgorithmStepDto() {}

    public AlgorithmStepDto(int stepNumber, String instruction, String codeSnippet, String note) {
        this.stepNumber = stepNumber;
        this.instruction = instruction;
        this.codeSnippet = codeSnippet;
        this.note = note;
    }

    public int getStepNumber() { return stepNumber; }
    public void setStepNumber(int stepNumber) { this.stepNumber = stepNumber; }

    public String getInstruction() {
        if (instruction != null && !instruction.isBlank()) {
            return instruction;
        }
        return action;
    }

    public void setInstruction(String instruction) {
        this.instruction = instruction;
        if (this.action == null) {
            this.action = instruction;
        }
    }

    public String getAction() {
        if (action != null && !action.isBlank()) {
            return action;
        }
        return instruction;
    }

    public void setAction(String action) {
        this.action = action;
        if (this.instruction == null) {
            this.instruction = action;
        }
    }

    public String getCodeSnippet() { return codeSnippet; }
    public void setCodeSnippet(String codeSnippet) { this.codeSnippet = codeSnippet; }

    public String getNote() {
        if (note != null && !note.isBlank()) {
            return note;
        }
        return explanation;
    }

    public void setNote(String note) {
        this.note = note;
        if (this.explanation == null) {
            this.explanation = note;
        }
    }

    public String getExplanation() {
        if (explanation != null && !explanation.isBlank()) {
            return explanation;
        }
        return note;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
        if (this.note == null) {
            this.note = explanation;
        }
    }

    public static Builder builder() { return new Builder(); }
    public static class Builder {
        private int stepNumber;
        private String instruction;
        private String action;
        private String codeSnippet;
        private String note;
        private String explanation;

        public Builder stepNumber(int stepNumber) { this.stepNumber = stepNumber; return this; }
        public Builder instruction(String instruction) { this.instruction = instruction; return this; }
        public Builder action(String action) { this.action = action; return this; }
        public Builder codeSnippet(String codeSnippet) { this.codeSnippet = codeSnippet; return this; }
        public Builder note(String note) { this.note = note; return this; }
        public Builder explanation(String explanation) { this.explanation = explanation; return this; }

        public AlgorithmStepDto build() {
            AlgorithmStepDto dto = new AlgorithmStepDto(stepNumber, instruction, codeSnippet, note);
            dto.setAction(action);
            dto.setExplanation(explanation);
            return dto;
        }
    }
}
