package com.conbuildai.backend.orchestration.entity;

public enum ExecutionStatus {
    PENDING,
    ANALYZING,
    PLANNING,
    GENERATING,
    TESTING,
    COMPLETED,
    FAILED,
    CANCELLED
}
