package com.conbuildai.backend.orchestration.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.conbuildai.backend.orchestration.entity.OrchestrationExecution;

public interface OrchestrationExecutionRepository
        extends JpaRepository<OrchestrationExecution, UUID> {

    List<OrchestrationExecution> findByProject_IdOrderByCreatedAtDesc(
            UUID projectId
    );

    Optional<OrchestrationExecution> findByIdAndProject_Id(
            UUID executionId,
            UUID projectId
    );
}
