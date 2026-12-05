package com.conbuildai.backend.ai.provider;

public interface AiProvider {

    String providerKey();

    AiGenerationResponse generate(AiGenerationRequest request);
}