package com.conbuildai.backend.project.dto;

import java.time.Instant;
import java.util.UUID;

import com.conbuildai.backend.project.entity.Project;
import com.conbuildai.backend.project.entity.ProjectStatus;

public record ProjectResponse(
        UUID id,
        String name,
        String description,
        ProjectStatus status,
        Instant createdAt,
        Instant updatedAt
) {

    public static ProjectResponse from(Project project) {
        return new ProjectResponse(
                project.getId(),
                project.getName(),
                project.getDescription(),
                project.getStatus(),
                project.getCreatedAt(),
                project.getUpdatedAt()
        );
    }
}