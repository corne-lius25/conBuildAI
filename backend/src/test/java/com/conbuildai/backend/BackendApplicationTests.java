
package com.conbuildai.backend;

import com.conbuildai.backend.project.repository.ProjectRepository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ProjectControllerIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ProjectRepository projectRepository;

    @Test
    void shouldCreateProject() throws Exception {
        mockMvc.perform(post("/api/v1/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "name": "Integration Test Project",
                        "description": "Testing project creation"
                    }
                    """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.name")
                        .value("Integration Test Project"))
                .andExpect(jsonPath("$.status").value("ACTIVE"));
    }

    @Test
    void shouldRejectEmptyProjectName() throws Exception {
        mockMvc.perform(post("/api/v1/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "name": "",
                        "description": "Invalid project"
                    }
                    """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void shouldReturnNotFoundForMissingProject() throws Exception {
        mockMvc.perform(get(
                "/api/v1/projects/00000000-0000-0000-0000-000000000001"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error")
                        .value(org.hamcrest.Matchers.containsString(
                                "Project not found")));
    }

    @Test
    void shouldRetrieveProjects() throws Exception {
        mockMvc.perform(get("/api/v1/projects"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON));
    }

    @Test
    void shouldUpdateProject() throws Exception {
        var project = projectRepository.save(
                new com.conbuildai.backend.project.entity.Project(
                        "Original Name", "Original description"));

        mockMvc.perform(put("/api/v1/projects/" + project.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "name": "Updated Name",
                        "description": "Updated description"
                    }
                    """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Name"))
                .andExpect(jsonPath("$.description")
                        .value("Updated description"));
    }
    @Test
void shouldArchiveProject() throws Exception {
    var project = projectRepository.save(
            new com.conbuildai.backend.project.entity.Project(
                    "Project to Archive",
                    "Testing archive functionality"));

    mockMvc.perform(patch(
            "/api/v1/projects/" + project.getId() + "/archive"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("ARCHIVED"));

    mockMvc.perform(get(
            "/api/v1/projects/" + project.getId()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("ARCHIVED"));
}

@Test
void shouldRestoreArchivedProject() throws Exception {
    var project = projectRepository.save(
            new com.conbuildai.backend.project.entity.Project(
                    "Project to Restore",
                    "Testing restore functionality"));

    mockMvc.perform(patch(
            "/api/v1/projects/" + project.getId() + "/archive"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("ARCHIVED"));

    mockMvc.perform(patch(
            "/api/v1/projects/" + project.getId() + "/restore"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("ACTIVE"));

    mockMvc.perform(get(
            "/api/v1/projects/" + project.getId()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("ACTIVE"));
}

    @Test
    void shouldDeleteProject() throws Exception {
        var project = projectRepository.save(
                new com.conbuildai.backend.project.entity.Project(
                        "Disposable Project", "Temporary test record"));

        mockMvc.perform(delete("/api/v1/projects/" + project.getId()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/projects/" + project.getId()))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldCreateExecution() throws Exception {
        var project = projectRepository.save(
                new com.conbuildai.backend.project.entity.Project(
                        "Execution Test Project",
                        "Testing execution creation"));

        mockMvc.perform(post(
                "/api/v1/projects/" + project.getId() + "/executions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "prompt": "Build a simple task management application"
                    }
                    """))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.projectId")
                        .value(project.getId().toString()))
                .andExpect(jsonPath("$.prompt")
                        .value("Build a simple task management application"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void shouldRejectEmptyExecutionPrompt() throws Exception {
        var project = projectRepository.save(
                new com.conbuildai.backend.project.entity.Project(
                        "Invalid Execution Project",
                        "Testing prompt validation"));

        mockMvc.perform(post(
                "/api/v1/projects/" + project.getId() + "/executions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "prompt": ""
                    }
                    """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void shouldRetrieveProjectExecutions() throws Exception {
        var project = projectRepository.save(
                new com.conbuildai.backend.project.entity.Project(
                        "Execution List Project",
                        "Testing execution listing"));

        mockMvc.perform(post(
                "/api/v1/projects/" + project.getId() + "/executions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "prompt": "First execution"
                    }
                    """))
                .andExpect(status().isAccepted());

        mockMvc.perform(get(
                "/api/v1/projects/" + project.getId() + "/executions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].prompt")
                        .value("First execution"))
                .andExpect(jsonPath("$[0].status").value("PENDING"));
    }

    @Test
    void shouldRetrieveExecutionById() throws Exception {
        var project = projectRepository.save(
                new com.conbuildai.backend.project.entity.Project(
                        "Single Execution Project",
                        "Testing execution retrieval"));

        String response = mockMvc.perform(post(
                "/api/v1/projects/" + project.getId() + "/executions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "prompt": "Create a secure login system"
                    }
                    """))
                .andExpect(status().isAccepted())
                .andReturn()
                .getResponse()
                .getContentAsString();

   String executionId = java.util.regex.Pattern
        .compile("\"id\":\"([^\"]+)\"")
        .matcher(response)
        .results()
        .findFirst()
        .orElseThrow(() -> new AssertionError(
                "Execution ID was not found in response"))
        .group(1);
        mockMvc.perform(get(
                "/api/v1/projects/" + project.getId()
                        + "/executions/" + executionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(executionId))
                .andExpect(jsonPath("$.prompt")
                        .value("Create a secure login system"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void shouldNotRetrieveExecutionUnderWrongProject() throws Exception {
        var project = projectRepository.save(
                new com.conbuildai.backend.project.entity.Project(
                        "Original Execution Project",
                        "Owns the execution"));

        var anotherProject = projectRepository.save(
                new com.conbuildai.backend.project.entity.Project(
                        "Different Project",
                        "Does not own the execution"));

        String response = mockMvc.perform(post(
                "/api/v1/projects/" + project.getId() + "/executions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "prompt": "Build a reporting dashboard"
                    }
                    """))
                .andExpect(status().isAccepted())
                .andReturn()
                .getResponse()
                .getContentAsString();

        String executionId = java.util.regex.Pattern
                .compile("\"id\"\\s*:\\s*\"([^\"]+)\"")
                .matcher(response)
                .results()
                .findFirst()
                .orElseThrow(() -> new AssertionError(
                        "Execution ID was not found in response"))
                .group(1);

        mockMvc.perform(get(
                "/api/v1/projects/" + anotherProject.getId()
                        + "/executions/" + executionId))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturnNotFoundWhenCreatingExecutionForMissingProject()
            throws Exception {
        mockMvc.perform(post(
                "/api/v1/projects/00000000-0000-0000-0000-000000000001/executions")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "prompt": "Build an application"
                    }
                    """))
                .andExpect(status().isNotFound());
    }
}
