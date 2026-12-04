package com.conbuildai.backend.project.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.conbuildai.backend.project.entity.Project;

public interface ProjectRepository extends JpaRepository<Project, UUID> {
}