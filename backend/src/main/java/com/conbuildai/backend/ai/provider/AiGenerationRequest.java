package com.conbuildai.backend.ai.provider;

public record AiGenerationRequest(
        String prompt,
        String systemInstruction,
        String modelName,
        Integer maxOutputTokens
) {
    public AiGenerationRequest {
        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException(
                    "AI generation prompt must not be empty."
            );
        }

        prompt = prompt.trim();

        if (systemInstruction != null) {
            systemInstruction = systemInstruction.trim();
        }

        if (modelName != null && modelName.isBlank()) {
            throw new IllegalArgumentException(
                    "Model name must not be blank when provided."
            );
        }

        if (maxOutputTokens != null && maxOutputTokens <= 0) {
            throw new IllegalArgumentException(
                    "Maximum output tokens must be greater than zero."
            );
        }
    }
}