package com.conbuildai.backend.ai.provider;

public record AiGenerationResponse(
        String providerKey,
        String modelName,
        String content,
        String finishReason,
        Integer inputTokens,
        Integer outputTokens
) {
    public AiGenerationResponse {
        if (providerKey == null || providerKey.isBlank()) {
            throw new IllegalArgumentException("Provider key is required.");
        }

        if (modelName == null || modelName.isBlank()) {
            throw new IllegalArgumentException("Model name is required.");
        }

        if (content == null) {
            throw new IllegalArgumentException("AI response content cannot be null.");
        }

        if (inputTokens != null && inputTokens < 0) {
            throw new IllegalArgumentException("Input token count cannot be negative.");
        }

        if (outputTokens != null && outputTokens < 0) {
            throw new IllegalArgumentException("Output token count cannot be negative.");
        }

        providerKey = providerKey.trim();
        modelName = modelName.trim();
    }
}