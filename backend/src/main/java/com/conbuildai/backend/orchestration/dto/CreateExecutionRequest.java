package com.conbuildai.backend.orchestration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateExecutionRequest(

        @NotBlank(message = "Execution prompt is required")
        @Size(max = 20000, message = "Execution prompt cannot exceed 20000 characters")
        String prompt

) {
}
