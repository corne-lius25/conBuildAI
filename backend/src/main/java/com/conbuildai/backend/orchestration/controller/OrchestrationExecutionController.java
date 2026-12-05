package com.conbuildai.backend.orchestration.controller;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.conbuildai.backend.orchestration.dto.CreateExecutionRequest;
import com.conbuildai.backend.orchestration.dto.ExecutionResponse;
import com.conbuildai.backend.orchestration.service.OrchestrationExecutionService;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/executions")
public class OrchestrationExecutionController {

    private final OrchestrationExecutionService executionService;

    public OrchestrationExecutionController(
            OrchestrationExecutionService executionService) {
        this.executionService = executionService;
    }

    @PostMapping
    public ResponseEntity<ExecutionResponse> createExecution(
            @PathVariable UUID projectId,
            @Valid @RequestBody CreateExecutionRequest request) {

        ExecutionResponse response = ExecutionResponse.from(
                executionService.createExecution(
                        projectId,
                        request.prompt()
                )
        );

        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<ExecutionResponse>> getProjectExecutions(
            @PathVariable UUID projectId) {

        List<ExecutionResponse> responses = executionService
                .getProjectExecutions(projectId)
                .stream()
                .map(ExecutionResponse::from)
                .toList();

        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{executionId}")
    public ResponseEntity<ExecutionResponse> getExecution(
            @PathVariable UUID projectId,
            @PathVariable UUID executionId) {

        ExecutionResponse response = ExecutionResponse.from(
                executionService.getExecution(projectId, executionId)
        );

        return ResponseEntity.ok(response);
    }
}
