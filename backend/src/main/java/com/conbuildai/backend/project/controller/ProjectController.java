package com.conbuildai.backend.project.controller;

import java.net.URI;
import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.conbuildai.backend.project.dto.CreateProjectRequest;
import com.conbuildai.backend.project.dto.ProjectResponse;
import com.conbuildai.backend.project.dto.UpdateProjectRequest;
import com.conbuildai.backend.project.service.ProjectService;

@RestController
@RequestMapping("/api/v1/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    // Create a project
    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(
            @Valid @RequestBody CreateProjectRequest request) {

        var project = projectService.createProject(
                request.name(),
                request.description()
        );

        return ResponseEntity
                .created(URI.create("/api/v1/projects/" + project.getId()))
                .body(ProjectResponse.from(project));
    }

    // Get all projects
    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getAllProjects() {

        var projects = projectService.getAllProjects()
                .stream()
                .map(ProjectResponse::from)
                .toList();

        return ResponseEntity.ok(projects);
    }

    // Get one project
    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponse> getProjectById(
            @PathVariable UUID id) {

        var project = projectService.getProjectById(id);

        return ResponseEntity.ok(ProjectResponse.from(project));
    }

    // Update a project
    @PutMapping("/{id}")
    public ResponseEntity<ProjectResponse> updateProject(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateProjectRequest request) {

        var project = projectService.updateProject(
                id,
                request.name(),
                request.description()
        );

        return ResponseEntity.ok(ProjectResponse.from(project));
    }
    @PatchMapping("/{id}/archive")
public ResponseEntity<ProjectResponse> archiveProject(
        @PathVariable UUID id) {

    var project = projectService.archiveProject(id);
    return ResponseEntity.ok(ProjectResponse.from(project));
}

@PatchMapping("/{id}/restore")
public ResponseEntity<ProjectResponse> restoreProject(
        @PathVariable UUID id) {

    var project = projectService.restoreProject(id);
    return ResponseEntity.ok(ProjectResponse.from(project));
}

    // Delete a project
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable UUID id) {

        projectService.deleteProject(id);

        return ResponseEntity.noContent().build();
    }
}