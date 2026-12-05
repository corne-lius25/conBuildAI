package com.conbuildai.backend.orchestration.entity;

import java.time.Instant;
import java.util.UUID;

import com.conbuildai.backend.project.entity.Project;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "orchestration_executions")
public class OrchestrationExecution {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String prompt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ExecutionStatus status;

    @Column(name = "provider_key", length = 50)
    private String providerKey;

    @Column(name = "model_name", length = 120)
    private String modelName;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    protected OrchestrationExecution() {
        // Required by JPA
    }

    public OrchestrationExecution(Project project, String prompt) {
        this.id = UUID.randomUUID();
        this.project = project;
        this.prompt = prompt;
        this.status = ExecutionStatus.PENDING;
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public void start() {
        requireStatus(ExecutionStatus.PENDING);
        this.status = ExecutionStatus.ANALYZING;
        this.startedAt = Instant.now();
    }

    public void advanceTo(ExecutionStatus nextStatus) {
        boolean validTransition =
                (status == ExecutionStatus.ANALYZING
                        && nextStatus == ExecutionStatus.PLANNING)
                || (status == ExecutionStatus.PLANNING
                        && nextStatus == ExecutionStatus.GENERATING)
                || (status == ExecutionStatus.GENERATING
                        && nextStatus == ExecutionStatus.TESTING);

        if (!validTransition) {
            throw new IllegalStateException(
                    "Invalid execution transition: "
                    + status + " -> " + nextStatus
            );
        }

        this.status = nextStatus;
    }

    public void complete() {
        requireStatus(ExecutionStatus.TESTING);
        this.status = ExecutionStatus.COMPLETED;
        this.completedAt = Instant.now();
    }

    public void fail(String message) {
        if (isTerminal()) {
            throw new IllegalStateException(
                    "A terminal execution cannot be failed again."
            );
        }

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException(
                    "Execution failure message must not be empty."
            );
        }

        this.status = ExecutionStatus.FAILED;
        this.errorMessage = message.trim();
        this.completedAt = Instant.now();
    }
    public void cancel() {
        if (isTerminal()) {
            throw new IllegalStateException(
                    "A terminal execution cannot be cancelled."
            );
        }

        this.status = ExecutionStatus.CANCELLED;
        this.completedAt = Instant.now();
    }

    public void setProviderDetails(String providerKey, String modelName) {
        if (this.status != ExecutionStatus.PENDING || this.startedAt != null) {
            throw new IllegalStateException(
                    "Provider details cannot be changed after execution starts."
            );
        }

        if (providerKey == null || providerKey.isBlank()
                || modelName == null || modelName.isBlank()) {
            throw new IllegalArgumentException(
                    "Provider key and model name are both required."
            );
        }

        if (providerKey.length() > 50 || modelName.length() > 120) {
            throw new IllegalArgumentException(
                    "Provider key or model name exceeds the allowed length."
            );
        }

        this.providerKey = providerKey.trim();
        this.modelName = modelName.trim();
    }
    private void requireStatus(ExecutionStatus expected) {
        if (this.status != expected) {
            throw new IllegalStateException(
                    "Expected status " + expected + " but was " + status
            );
        }
    }

    private boolean isTerminal() {
        return status == ExecutionStatus.COMPLETED
                || status == ExecutionStatus.FAILED
                || status == ExecutionStatus.CANCELLED;
    }

    public UUID getId() {
        return id;
    }

    public Project getProject() {
        return project;
    }

    public String getPrompt() {
        return prompt;
    }

    public ExecutionStatus getStatus() {
        return status;
    }

    public String getProviderKey() {
        return providerKey;
    }

    public String getModelName() {
        return modelName;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public String getErrorMessage() {
        return errorMessage;
    }
}
