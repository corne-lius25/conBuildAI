package com.conbuildai.backend.ai.provider;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AiGenerationResponseTests {

    @Test
    void shouldCreateValidResponse() {
        AiGenerationResponse response = new AiGenerationResponse(
                "groq", "model-1", "Generated code", "STOP", 100, 200
        );

        assertEquals("groq", response.providerKey());
        assertEquals("model-1", response.modelName());
        assertEquals("Generated code", response.content());
        assertEquals(100, response.inputTokens());
        assertEquals(200, response.outputTokens());
    }

    @Test
    void shouldTrimProviderAndModelNames() {
        AiGenerationResponse response = new AiGenerationResponse(
                " groq ", " model-1 ", "Generated code", null, null, null
        );

        assertEquals("groq", response.providerKey());
        assertEquals("model-1", response.modelName());
    }

    @Test
    void shouldRejectNullProviderKey() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationResponse(
                        null, "model-1", "content", null, null, null));
    }

    @Test
    void shouldRejectBlankProviderKey() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationResponse(
                        " ", "model-1", "content", null, null, null));
    }

    @Test
    void shouldRejectBlankModelName() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationResponse(
                        "groq", " ", "content", null, null, null));
    }

    @Test
    void shouldRejectNullContent() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationResponse(
                        "groq", "model-1", null, null, null, null));
    }

    @Test
    void shouldRejectNegativeInputTokens() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationResponse(
                        "groq", "model-1", "content", null, -1, 10));
    }

    @Test
    void shouldRejectNegativeOutputTokens() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationResponse(
                        "groq", "model-1", "content", null, 10, -1));
    }

    @Test
    void shouldAllowUnknownTokenUsage() {
        AiGenerationResponse response = new AiGenerationResponse(
                "groq", "model-1", "content", null, null, null
        );

        assertNull(response.inputTokens());
        assertNull(response.outputTokens());
    }
}