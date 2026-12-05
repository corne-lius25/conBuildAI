package com.conbuildai.backend.ai.provider;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.conbuildai.backend.ai.provider.exception.AiProviderNotFoundException;
import com.conbuildai.backend.ai.provider.exception.DuplicateAiProviderException;

class AiProviderRegistryTests {

    @Test
    void shouldRegisterAndRetrieveProvider() {
        AiProvider provider = provider("groq");
        AiProviderRegistry registry = new AiProviderRegistry(List.of(provider));

        assertSame(provider, registry.getProvider("groq"));
    }

    @Test
    void shouldNormalizeProviderKeysDuringLookup() {
        AiProvider provider = provider("Groq");
        AiProviderRegistry registry = new AiProviderRegistry(List.of(provider));

        assertSame(provider, registry.getProvider("  GROQ  "));
    }

    @Test
    void shouldNormalizeKeysDuringRegistration() {
        AiProviderRegistry registry = new AiProviderRegistry(
                List.of(provider("  Gemini  "))
        );

        assertSame(providerReference(registry, "gemini"), registry.getProvider("GEMINI"));
    }

    @Test
    void shouldRejectDuplicateProviderKeysRegardlessOfCase() {
        AiProvider first = provider("groq");
        AiProvider second = provider("GROQ");

        assertThrows(
                DuplicateAiProviderException.class,
                () -> new AiProviderRegistry(List.of(first, second))
        );
    }

    @Test
    void shouldRejectUnknownProvider() {
        AiProviderRegistry registry = new AiProviderRegistry(
                List.of(provider("groq"))
        );

        assertThrows(
                AiProviderNotFoundException.class,
                () -> registry.getProvider("gemini")
        );
    }

    @Test
    void shouldRejectBlankProviderKeys() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new AiProviderRegistry(List.of(provider("  ")))
        );
    }

    @Test
    void shouldRejectNullProviderEntries() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new AiProviderRegistry(Arrays.asList((AiProvider) null))
        );
    }

    @Test
    void shouldReturnSortedAvailableProviderKeys() {
        AiProviderRegistry registry = new AiProviderRegistry(
                List.of(
                        provider("openai"),
                        provider("groq"),
                        provider("gemini")
                )
        );

        assertEquals(
                List.of("gemini", "groq", "openai"),
                registry.getAvailableProviderKeys()
        );
    }

    private AiProvider provider(String key) {
        return new AiProvider() {
            @Override
            public String providerKey() {
                return key;
            }

            @Override
            public AiGenerationResponse generate(AiGenerationRequest request) {
                throw new UnsupportedOperationException("Test provider only.");
            }
        };
    }

    private AiProvider providerReference(
            AiProviderRegistry registry,
            String key) {
        return registry.getProvider(key);
    }
}