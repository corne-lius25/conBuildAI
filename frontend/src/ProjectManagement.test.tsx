
import { describe, it, expect, vi, afterEach } from "vitest";
import {
  render,
  screen,
  waitFor,
  cleanup,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  ProjectOverview,
  ProjectManagement,
} from "./ProjectManagement";

import type { ApiProject } from "./api/projects";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const activeProject: ApiProject = {
  id: "project-123",
  name: "conBuildAI",
  description: "An AI-powered software development platform.",
  status: "ACTIVE",
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-03T12:00:00Z",
};

const archivedProject: ApiProject = {
  ...activeProject,
  id: "project-456",
  name: "Archived Project",
  status: "ARCHIVED",
};

const overviewActions = () => ({
  onUpdate: vi.fn().mockResolvedValue(undefined),
  onArchive: vi.fn().mockResolvedValue(undefined),
  onRestore: vi.fn().mockResolvedValue(undefined),
  onDelete: vi.fn().mockResolvedValue(undefined),
});

describe("ProjectOverview", () => {
  it("displays project information", () => {
    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...overviewActions()}
      />
    );

    expect(screen.getByText("Project information")).toBeInTheDocument();

    expect(
      screen.getByText("An AI-powered software development platform.")
    ).toBeInTheDocument();
    expect(screen.getByText("ACTIVE")).toBeInTheDocument();
    expect(screen.getByText("project-123")).toBeInTheDocument();
  });

  it("shows the fallback when the description is empty", () => {
    render(
      <ProjectOverview
        project={{ ...activeProject, description: null }}
        busy={false}
        message=""
        error=""
        {...overviewActions()}
      />
    );

    expect(
      screen.getByText("No description provided.")
    ).toBeInTheDocument();
  });

  it("enters edit mode and displays existing values", async () => {
    const user = userEvent.setup();

    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...overviewActions()}
      />
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));

    expect(screen.getByLabelText("Project name")).toHaveValue("conBuildAI");

    expect(screen.getByLabelText("Description")).toHaveValue(
      "An AI-powered software development platform."
    );

    expect(
      screen.getByRole("button", { name: /save changes/i })
    ).toBeInTheDocument();
  });

  it("updates project details when the form is submitted", async () => {
    const user = userEvent.setup();
    const actions = overviewActions();

    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...actions}
      />
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));

    await user.clear(screen.getByLabelText("Project name"));
    await user.type(
      screen.getByLabelText("Project name"),
      "conBuildAI Platform"
    );

    await user.clear(screen.getByLabelText("Description"));
    await user.type(
      screen.getByLabelText("Description"),
      "A production-ready AI development platform."
    );

    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(actions.onUpdate).toHaveBeenCalledWith(
        "project-123",
        "conBuildAI Platform",
        "A production-ready AI development platform."
      );
    });

    expect(
      screen.getByRole("button", { name: /edit/i })
    ).toBeInTheDocument();
  });

  it("trims whitespace before saving project details", async () => {
    const user = userEvent.setup();
    const actions = overviewActions();

    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...actions}
      />
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));

    const nameInput = screen.getByLabelText("Project name");

    await user.clear(nameInput);
    await user.type(nameInput, "  New Project  ");

    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(actions.onUpdate).toHaveBeenCalledWith(
        "project-123",
        "New Project",
        "An AI-powered software development platform."
      );
    });
  });

  it("does not save when the project name contains only whitespace", async () => {
    const user = userEvent.setup();
    const actions = overviewActions();

    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...actions}
      />
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));

    const nameInput = screen.getByLabelText("Project name");

    await user.clear(nameInput);
    await user.type(nameInput, "   ");

    expect(
      screen.getByRole("button", { name: /save changes/i })
    ).toBeDisabled();

    expect(actions.onUpdate).not.toHaveBeenCalled();
  });

  it("cancels editing without calling update", async () => {
    const user = userEvent.setup();
    const actions = overviewActions();

    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...actions}
      />
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));
    await user.click(screen.getByRole("button", { name: /cancel/i }));

    expect(actions.onUpdate).not.toHaveBeenCalled();

    expect(
      screen.getByRole("button", { name: /edit/i })
    ).toBeInTheDocument();
  });

  it("archives an active project", async () => {
    const user = userEvent.setup();
    const actions = overviewActions();

    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...actions}
      />
    );

    await user.click(
      screen.getByRole("button", { name: /archive project/i })
    );

    expect(actions.onArchive).toHaveBeenCalledWith("project-123");
  });

  it("restores an archived project", async () => {
    const user = userEvent.setup();
    const actions = overviewActions();

    render(
      <ProjectOverview
        project={archivedProject}
        busy={false}
        message=""
        error=""
        {...actions}
      />
    );

    await user.click(
      screen.getByRole("button", { name: /restore project/i })
    );

    expect(actions.onRestore).toHaveBeenCalledWith("project-456");
  });

  it("deletes a project after confirmation", async () => {
    const user = userEvent.setup();
    const actions = overviewActions();
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...actions}
      />
    );

    await user.click(
      screen.getByRole("button", { name: /delete permanently/i })
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      'Permanently delete "conBuildAI"? This action cannot be undone.'
    );

    expect(actions.onDelete).toHaveBeenCalledWith("project-123");
  });

  it("does not delete a project when confirmation is cancelled", async () => {
    const user = userEvent.setup();
    const actions = overviewActions();

    vi.spyOn(window, "confirm").mockReturnValue(false);

    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...actions}
      />
    );

    await user.click(
      screen.getByRole("button", { name: /delete permanently/i })
    );

    expect(actions.onDelete).not.toHaveBeenCalled();
  });

  it("disables project actions while busy", () => {
    const actions = overviewActions();

    render(
      <ProjectOverview
        project={activeProject}
        busy={true}
        message=""
        error=""
        {...actions}
      />
    );

    expect(
      screen.getByRole("button", { name: /edit/i })
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: /archive project/i })
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: /delete permanently/i })
    ).toBeDisabled();

    expect(
      screen.getByText("Processing project action...")
    ).toBeInTheDocument();
  });

  it("displays success and error messages", () => {
    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message="Project updated successfully."
        error="Unable to update project."
        {...overviewActions()}
      />
    );

    expect(
      screen.getByText("Project updated successfully.")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent("Unable to update project.");
  });

  it("does not leave edit mode if update fails", async () => {
    const user = userEvent.setup();

    const actions = {
      ...overviewActions(),
      onUpdate: vi.fn().mockRejectedValue(new Error("Update failed")),
    };

    render(
      <ProjectOverview
        project={activeProject}
        busy={false}
        message=""
        error=""
        {...actions}
      />
    );

    await user.click(screen.getByRole("button", { name: /edit/i }));

    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(actions.onUpdate).toHaveBeenCalled();
    });

    expect(screen.getByLabelText("Project name")).toBeInTheDocument();
  });
});

describe("ProjectManagement", () => {
  const projects = [activeProject, archivedProject];

  it("displays the project list", () => {
    render(
      <ProjectManagement
        projects={projects}
        onOpen={vi.fn()}
        loading={false}
        busy={false}
      />
    );

    expect(screen.getByText("All projects")).toBeInTheDocument();
    expect(screen.getByText("conBuildAI")).toBeInTheDocument();
    expect(screen.getByText("Archived Project")).toBeInTheDocument();
  });

  it("displays loading feedback", () => {
    render(
      <ProjectManagement
        projects={[]}
        onOpen={vi.fn()}
        loading={true}
        busy={false}
      />
    );

    expect(screen.getByText("Loading projects...")).toBeInTheDocument();
  });

  it("displays an empty state when there are no projects", () => {
    render(
      <ProjectManagement
        projects={[]}
        onOpen={vi.fn()}
        loading={false}
        busy={false}
      />
    );

    expect(screen.getByText("No projects found.")).toBeInTheDocument();
  });

  it("filters projects to show only active projects", async () => {
    const user = userEvent.setup();

    render(
      <ProjectManagement
        projects={projects}
        onOpen={vi.fn()}
        loading={false}
        busy={false}
      />
    );

    await user.click(screen.getByRole("button", { name: "Active" }));

    expect(screen.getByText("conBuildAI")).toBeInTheDocument();
    expect(screen.queryByText("Archived Project")).not.toBeInTheDocument();
  });

  it("filters projects to show only archived projects", async () => {
    const user = userEvent.setup();

    render(
      <ProjectManagement
        projects={projects}
        onOpen={vi.fn()}
        loading={false}
        busy={false}
      />
    );

    await user.click(screen.getByRole("button", { name: "Archived" }));

    expect(screen.getByText("Archived Project")).toBeInTheDocument();
    expect(screen.queryByText("conBuildAI")).not.toBeInTheDocument();
  });

  it("shows an empty state when the selected filter has no results", async () => {
    const user = userEvent.setup();

    render(
      <ProjectManagement
        projects={[activeProject]}
        onOpen={vi.fn()}
        loading={false}
        busy={false}
      />
    );

    await user.click(screen.getByRole("button", { name: "Archived" }));

    expect(
      screen.getByText("No archived projects found.")
    ).toBeInTheDocument();
  });

  it("opens the selected project", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();

    render(
      <ProjectManagement
        projects={projects}
        onOpen={onOpen}
        loading={false}
        busy={false}
      />
    );

    const openButtons = screen.getAllByRole("button", { name: "Open" });

    await user.click(openButtons[0]);

    expect(onOpen).toHaveBeenCalledWith("project-123");
  });

  it("disables Open buttons while busy", () => {
    render(
      <ProjectManagement
        projects={projects}
        onOpen={vi.fn()}
        loading={false}
        busy={true}
      />
    );

    const openButtons = screen.getAllByRole("button", { name: "Open" });

    openButtons.forEach((button) => {
      expect(button).toBeDisabled();
    });
  });

  it("returns to all projects when the All filter is selected", async () => {
    const user = userEvent.setup();

    render(
      <ProjectManagement
        projects={projects}
        onOpen={vi.fn()}
        loading={false}
        busy={false}
      />
    );

    await user.click(screen.getByRole("button", { name: "Active" }));

    expect(screen.queryByText("Archived Project")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "All" }));

    expect(screen.getByText("conBuildAI")).toBeInTheDocument();
    expect(screen.getByText("Archived Project")).toBeInTheDocument();
  });
});
