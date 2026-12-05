CREATE TABLE orchestration_executions (
    id UUID PRIMARY KEY,
    project_id UUID NOT NULL,
    prompt TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    provider_key VARCHAR(50),
    model_name VARCHAR(120),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    error_message TEXT,

    CONSTRAINT fk_executions_project
        FOREIGN KEY (project_id)
        REFERENCES projects(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_execution_status
        CHECK (status IN (
            'PENDING',
            'ANALYZING',
            'PLANNING',
            'GENERATING',
            'TESTING',
            'COMPLETED',
            'FAILED',
            'CANCELLED'
        ))
);

CREATE INDEX idx_executions_project_created
    ON orchestration_executions (project_id, created_at DESC);

CREATE INDEX idx_executions_status
    ON orchestration_executions (status);
