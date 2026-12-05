package com.conbuildai.backend.orchestration.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.conbuildai.backend.orchestration.entity.OrchestrationExecution;
import com.conbuildai.backend.orchestration.repository.OrchestrationExecutionRepository;
import com.conbuildai.backend.project.entity.Project;
import com.conbuildai.backend.orchestration.exception.ExecutionNotFoundException;
import com.conbuildai.backend.project.service.ProjectService;

@Service
@Transactional
public class OrchestrationExecutionService {

    private final OrchestrationExecutionRepository executionRepository;
    private final ProjectService projectService;

    public OrchestrationExecutionService(
            OrchestrationExecutionRepository executionRepository,
            ProjectService projectService) {
        this.executionRepository = executionRepository;
        this.projectService = projectService;
    }

    public OrchestrationExecution createExecution(
            UUID projectId,
            String prompt) {

        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException(
                    "Execution prompt must not be empty."
            );
        }

        Project project = projectService.getProjectById(projectId);

        OrchestrationExecution execution =
                new OrchestrationExecution(project, prompt.trim());

        return executionRepository.save(execution);
    }

    @Transactional(readOnly = true)
    public List<OrchestrationExecution> getProjectExecutions(
            UUID projectId) {

        projectService.getProjectById(projectId);

        return executionRepository
                .findByProject_IdOrderByCreatedAtDesc(projectId);
    }

    @Transactional(readOnly = true)
    public OrchestrationExecution getExecution(
            UUID projectId,
            UUID executionId) {

        projectService.getProjectById(projectId);

        return executionRepository
                .findByIdAndProject_Id(executionId, projectId)
                .orElseThrow(() -> new ExecutionNotFoundException(
                        "Execution not found: " + executionId
                ));
    }
}

