
package com.conbuildai.backend.project.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.conbuildai.backend.project.entity.Project;
import com.conbuildai.backend.project.exception.ProjectNotFoundException;
import com.conbuildai.backend.project.repository.ProjectRepository;

@Service
@Transactional
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    public Project createProject(String name, String description) {
        Project project = new Project(name, description);
        return projectRepository.save(project);
    }

    @Transactional(readOnly = true)
    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Project getProjectById(UUID id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException(
                        "Project not found: " + id));
    }

    public Project updateProject(
            UUID id,
            String name,
            String description) {

        Project project = getProjectById(id);
        project.updateDetails(name, description);

        return projectRepository.save(project);
    }
    public Project archiveProject(UUID id) {
    Project project = getProjectById(id);
    project.archive();
    return projectRepository.save(project);
}

public Project restoreProject(UUID id) {
    Project project = getProjectById(id);
    project.restore();
    return projectRepository.save(project);
}

    public void deleteProject(UUID id) {
        Project project = getProjectById(id);
        projectRepository.delete(project);
    }
}
