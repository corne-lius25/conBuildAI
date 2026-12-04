package com.conbuildai.backend.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProjectRequest(

        @NotBlank(message = "Project name is required")
        @Size(max = 120, message = "Project name cannot exceed 120 characters")
        String name,

        @Size(max = 5000, message = "Description cannot exceed 5000 characters")
        String description

) {
}