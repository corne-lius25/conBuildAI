package com.conbuildai.backend.ai.provider.exception;

public class DuplicateAiProviderException extends IllegalStateException {

    public DuplicateAiProviderException(String message) {
        super(message);
    }
}