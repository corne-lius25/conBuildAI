package com.conbuildai.backend.orchestration.entity;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.conbuildai.backend.project.entity.Project;

class OrchestrationExecutionTests {

    private OrchestrationExecution execution;

    @BeforeEach
    void setUp() {
        Project project = new Project(
                "Lifecycle Test Project",
                "Project used to test execution lifecycle."
        );
        execution = new OrchestrationExecution(
                project,
                "Build a simple task management application."
        );
    }

    @Test
    void shouldStartPendingExecution() {
        execution.start();

        assertEquals(ExecutionStatus.ANALYZING, execution.getStatus());
        assertNotNull(execution.getStartedAt());
    }

    @Test
    void shouldFollowValidExecutionLifecycle() {
        execution.start();
        execution.advanceTo(ExecutionStatus.PLANNING);
        execution.advanceTo(ExecutionStatus.GENERATING);
        execution.advanceTo(ExecutionStatus.TESTING);
        execution.complete();

        assertEquals(ExecutionStatus.COMPLETED, execution.getStatus());
        assertNotNull(execution.getCompletedAt());
    }

    @Test
    void shouldRejectStartingExecutionMoreThanOnce() {
        execution.start();

        assertThrows(
                IllegalStateException.class,
                () -> execution.start()
        );
    }

    @Test
    void shouldRejectInvalidLifecycleTransition() {
        assertThrows(
                IllegalStateException.class,
                () -> execution.advanceTo(ExecutionStatus.GENERATING)
        );
    }

    @Test
    void shouldRejectCompletionBeforeTesting() {
        execution.start();

        assertThrows(
                IllegalStateException.class,
                () -> execution.complete()
        );
    }

    @Test
    void shouldFailExecution() {
        execution.start();
        execution.fail("AI provider request failed.");

        assertEquals(ExecutionStatus.FAILED, execution.getStatus());
        assertEquals(
                "AI provider request failed.",
                execution.getErrorMessage()
        );
        assertNotNull(execution.getCompletedAt());
    }

    @Test
    void shouldCancelExecution() {
        execution.cancel();

        assertEquals(ExecutionStatus.CANCELLED, execution.getStatus());
        assertNotNull(execution.getCompletedAt());
    }

    @Test
    void shouldRejectFailingTerminalExecution() {
        execution.cancel();

        assertThrows(
                IllegalStateException.class,
                () -> execution.fail("Another failure.")
        );
    }

    @Test
    void shouldRejectCancellingCompletedExecution() {
        execution.start();
        execution.advanceTo(ExecutionStatus.PLANNING);
        execution.advanceTo(ExecutionStatus.GENERATING);
        execution.advanceTo(ExecutionStatus.TESTING);
        execution.complete();

        assertThrows(
                IllegalStateException.class,
                () -> execution.cancel()
        );
    }

    @Test
    void shouldRejectTransitionFromTerminalExecution() {
        execution.cancel();

        assertThrows(
                IllegalStateException.class,
                () -> execution.advanceTo(ExecutionStatus.ANALYZING)
        );
    }

    @Test
    void shouldRejectNullFailureMessage() {
        assertThrows(
                IllegalArgumentException.class,
                () -> execution.fail(null)
        );
    }

    @Test
    void shouldRejectBlankFailureMessage() {
        assertThrows(
                IllegalArgumentException.class,
                () -> execution.fail("   ")
        );
    }

    @Test
    void shouldRejectIncompleteProviderDetails() {
        assertThrows(
                IllegalArgumentException.class,
                () -> execution.setProviderDetails("openai", null)
        );
    }

    @Test
    void shouldRejectBlankProviderDetails() {
        assertThrows(
                IllegalArgumentException.class,
                () -> execution.setProviderDetails(" ", "gpt-model")
        );
    }

    @Test
    void shouldAcceptProviderDetailsBeforeExecutionStarts() {
        execution.setProviderDetails("openai", "gpt-model");

        assertEquals("openai", execution.getProviderKey());
        assertEquals("gpt-model", execution.getModelName());
    }

    @Test
    void shouldRejectChangingProviderDetailsAfterExecutionStarts() {
        execution.setProviderDetails("openai", "gpt-model");
        execution.start();

        assertThrows(
                IllegalStateException.class,
                () -> execution.setProviderDetails("gemini", "gemini-model")
        );
    }}