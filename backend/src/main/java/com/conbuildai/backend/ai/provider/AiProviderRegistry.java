package com.conbuildai.backend.ai.provider;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.stereotype.Component;

import com.conbuildai.backend.ai.provider.exception.AiProviderNotFoundException;
import com.conbuildai.backend.ai.provider.exception.DuplicateAiProviderException;

@Component
public class AiProviderRegistry {

    private final Map<String, AiProvider> providers;

    public AiProviderRegistry(List<AiProvider> availableProviders) {
        Map<String, AiProvider> registeredProviders = new LinkedHashMap<>();

        for (AiProvider provider : availableProviders) {
            if (provider == null) {
                throw new IllegalArgumentException(
                        "AI provider registration cannot contain null."
                );
            }

            String key = normalizeKey(provider.providerKey());

            AiProvider existing = registeredProviders.putIfAbsent(key, provider);

            if (existing != null) {
                throw new DuplicateAiProviderException(
                        "Duplicate AI provider key: " + key
                );
            }
        }

        this.providers = Collections.unmodifiableMap(registeredProviders);
    }

    public AiProvider getProvider(String providerKey) {
        String normalizedKey = normalizeKey(providerKey);

        AiProvider provider = providers.get(normalizedKey);

        if (provider == null) {
            throw new AiProviderNotFoundException(
                    "AI provider is not registered: " + normalizedKey
            );
        }

        return provider;
    }

    public List<String> getAvailableProviderKeys() {
        List<String> keys = new ArrayList<>(providers.keySet());
        Collections.sort(keys);
        return List.copyOf(keys);
    }

    private String normalizeKey(String providerKey) {
        if (providerKey == null || providerKey.isBlank()) {
            throw new IllegalArgumentException(
                    "AI provider key must not be empty."
            );
        }

        return providerKey.trim().toLowerCase(Locale.ROOT);
    }
}