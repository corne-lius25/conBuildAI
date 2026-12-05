package com.conbuildai.backend.ai.provider;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AiProviderContractTests {

    @Test
    void implementationShouldFollowCommonProviderContract() {
        AiProvider provider = new TestAiProvider();

        AiGenerationResponse response = provider.generate(
                new AiGenerationRequest("Build an application", null, null, 1000)
        );

        assertEquals("test", provider.providerKey());
        assertEquals("test", response.providerKey());
        assertEquals("Generated result", response.content());
    }

    private static class TestAiProvider implements AiProvider {

        @Override
        public String providerKey() {
            return "test";
        }

        @Override
        public AiGenerationResponse generate(AiGenerationRequest request) {
            return new AiGenerationResponse(
                    providerKey(),
                    "test-model",
                    "Generated result",
                    "STOP",
                    null,
                    null
            );
        }
    }
}