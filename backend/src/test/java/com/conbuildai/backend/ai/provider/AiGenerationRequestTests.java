package com.conbuildai.backend.ai.provider;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AiGenerationRequestTests {

    @Test
    void shouldCreateValidRequest() {
        AiGenerationRequest request = new AiGenerationRequest(
                "Build a REST API", "You are a developer", "model-1", 2000
        );

        assertEquals("Build a REST API", request.prompt());
        assertEquals(2000, request.maxOutputTokens());
    }

    @Test
    void shouldTrimPromptAndSystemInstruction() {
        AiGenerationRequest request = new AiGenerationRequest(
                "  Build an app  ", "  Be concise  ", null, null
        );

        assertEquals("Build an app", request.prompt());
        assertEquals("Be concise", request.systemInstruction());
    }

    @Test
    void shouldRejectNullPrompt() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationRequest(null, null, null, null));
    }

    @Test
    void shouldRejectBlankPrompt() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationRequest("   ", null, null, null));
    }

    @Test
    void shouldRejectBlankModelNameWhenProvided() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationRequest("Build an app", null, " ", null));
    }

    @Test
    void shouldRejectZeroOutputTokens() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationRequest("Build an app", null, null, 0));
    }

    @Test
    void shouldRejectNegativeOutputTokens() {
        assertThrows(IllegalArgumentException.class,
                () -> new AiGenerationRequest("Build an app", null, null, -1));
    }

    @Test
    void shouldAllowOptionalFieldsToBeNull() {
        AiGenerationRequest request = new AiGenerationRequest(
                "Build an app", null, null, null
        );

        assertNull(request.systemInstruction());
        assertNull(request.modelName());
        assertNull(request.maxOutputTokens());
    }
}