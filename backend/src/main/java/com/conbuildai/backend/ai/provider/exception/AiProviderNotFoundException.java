package com.conbuildai.backend.ai.provider.exception;

public class AiProviderNotFoundException extends RuntimeException {

    public AiProviderNotFoundException(String message) {
        super(message);
    }
}