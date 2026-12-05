package com.conbuildai.backend.orchestration.dto;

import java.time.Instant;
import java.util.UUID;

import com.conbuildai.backend.orchestration.entity.ExecutionStatus;
import com.conbuildai.backend.orchestration.entity.OrchestrationExecution;

public record ExecutionResponse(
        UUID id,
        UUID projectId,
        String prompt,
        ExecutionStatus status,
        String providerKey,
        String modelName,
        Instant createdAt,
        Instant startedAt,
        Instant completedAt,
        Instant updatedAt,
        String errorMessage
) {

    public static ExecutionResponse from(
            OrchestrationExecution execution) {

        return new ExecutionResponse(
                execution.getId(),
                execution.getProject().getId(),
                execution.getPrompt(),
                execution.getStatus(),
                execution.getProviderKey(),
                execution.getModelName(),
                execution.getCreatedAt(),
                execution.getStartedAt(),
                execution.getCompletedAt(),
                execution.getUpdatedAt(),
                execution.getErrorMessage()
        );
    }
}
