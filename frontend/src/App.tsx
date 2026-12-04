import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  BarChart3, Bot, Check, Circle, Code2, FolderKanban, LayoutDashboard,
  Loader2, Play, Plus, Settings as SettingsIcon, ShieldCheck, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  agentSeed, files, fixes, logLines, modelUsage,
  routingExamples, tests,
} from "./data";
import type { Agent, Status } from "./data";

import {
  getProjects,
  createProject as createProjectRequest,
  updateProject as updateProjectRequest,
  archiveProject as archiveProjectRequest,
  restoreProject as restoreProjectRequest,
  deleteProject as deleteProjectRequest,
} from "./api/projects";

import {
  ProjectManagement,
  ProjectOverview,
} from "./ProjectManagement";

import type { ApiProject } from "./api/projects";

type SectionId = "overview" | "projects" | "agents" | "code" | "qa" | "models" | "settings";

const sections: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "agents", label: "Agent workspace", icon: Bot },
  { id: "code", label: "Code workspace", icon: Code2 },
  { id: "qa", label: "Quality assurance", icon: ShieldCheck },
  { id: "models", label: "Model analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

const sectionMeta: Record<SectionId, {
  eyebrow: string;
  title: string;
  description: string;
}> = {
  overview: {
    eyebrow: "WORKSPACE",
    title: "Overview",
    description: "Monitor your project and development activity.",
  },
  projects: {
    eyebrow: "WORKSPACE",
    title: "Projects",
    description: "Create and manage your software projects.",
  },
  agents: {
    eyebrow: "ORCHESTRATION",
    title: "Agent workspace",
    description: "Inspect specialist agent tasks and coordination.",
  },
  code: {
    eyebrow: "DEVELOPMENT",
    title: "Code workspace",
    description: "Browse generated application source files.",
  },
  qa: {
    eyebrow: "VALIDATION",
    title: "Quality assurance",
    description: "Review test results, corrections and execution output.",
  },
  models: {
    eyebrow: "INTELLIGENCE",
    title: "Model analytics",
    description: "Inspect model usage and routing decisions.",
  },
  settings: {
    eyebrow: "CONFIGURATION",
    title: "Settings",
    description: "Configure orchestration and execution preferences.",
  },
};

function StatusIcon({ status }: { status: Status }) {
  if (status === "done") return <Check size={14} aria-label="Done" />;
  if (status === "running") return <Loader2 size={14} className="spin" aria-label="Running" />;
  if (status === "failed") return <X size={14} aria-label="Failed" />;
  return <Circle size={10} aria-label="Queued" />;
}

function Projects({
  onAdd,
  creating,
  error,
}: {
  onAdd: (name: string, description: string) => Promise<void>;
  creating: boolean;
  error: string;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !description.trim()) return;

    try {
      await onAdd(name.trim(), description.trim());
      setName("");
      setDescription("");
    } catch {
      // The parent displays the API error.
    }
  };

  return (
    <section className="panel">
      <h2>New project</h2>

      <form onSubmit={submit} className="form">
        <label>
          Project name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
            placeholder="Student management system"
            required
          />
        </label>

        <label>
          Describe the application
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={5000}
            placeholder="Build a student management system with login, registration and an admin dashboard."
            required
          />
        </label>

        <button
          className="btn primary"
          type="submit"
          disabled={!name.trim() || !description.trim() || creating}
        >
          {creating ? "Creating..." : "Create project"}
        </button>
      </form>

      {error && <p role="alert" className="muted">{error}</p>}
    </section>
  );
}

function AgentWorkspace() {
  const [agents, setAgents] = useState<Agent[]>(agentSeed);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setAgents((prev) => {
        const i = prev.findIndex((a) => a.status !== "done");
        if (i === -1) return prev;
        return prev.map((a, k) =>
          k === i ? { ...a, status: a.status === "running" ? "done" : "running" } : a,
        );
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && agents.every((a) => a.status === "done")) setRunning(false);
  }, [agents, running]);

  const start = () => {
    setAgents((prev) => prev.map((a) => ({ ...a, status: "queued" as Status })));
    setRunning(true);
  };

  return (
    <>
      <div className="page-actions">
        <button className="btn primary" onClick={start} disabled={running}>
          <Play size={16} /> {running ? "Running simulation" : "Replay simulation"}
        </button>
      </div>
      <section className="panel">
        <table className="table">
          <thead><tr><th>Agent</th><th>Task</th><th>Model</th><th>Status</th></tr></thead>
          <tbody>
            {agents.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td className="muted">{a.task}</td>
                <td className="mono">{a.model}</td>
                <td><span className={`status ${a.status}`}><StatusIcon status={a.status} /> {a.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function CodeWorkspace() {
  const [selected, setSelected] = useState(files[0].path);
  const file = files.find((f) => f.path === selected) ?? files[0];
  return (
    <div className="code-layout">
      <nav className="tree" aria-label="Generated files">
        {files.map((f) => (
          <button key={f.path} className={f.path === selected ? "active" : ""} onClick={() => setSelected(f.path)}>
            {f.path}
          </button>
        ))}
      </nav>
      <section className="panel code-panel">
        <div className="code-head mono">{file.path}</div>
        <pre className="code">
          {file.code.split("\n").map((line, i) => (
            <div key={i} className="line"><span className="ln">{i + 1}</span>{line}</div>
          ))}
        </pre>
      </section>
    </div>
  );
}

function QualityAssurance() {
  return (
    <>
      <div className="grid-2">
        <section className="panel">
          <h2>Test results</h2>
          <table className="table">
            <thead><tr><th>Suite</th><th>Check</th><th>Result</th></tr></thead>
            <tbody>
              {tests.map((t) => (
                <tr key={t.name}>
                  <td className="muted">{t.suite}</td>
                  <td>{t.name}</td>
                  <td><span className={`status ${t.passed ? "done" : "failed"}`}>
                    <StatusIcon status={t.passed ? "done" : "failed"} /> {t.passed ? "passed" : "failed"}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="panel">
          <h2>Correction attempts</h2>
          {fixes.map((f) => (
            <dl key={f.attempt} className="facts">
              <dt>Attempt</dt><dd>{f.attempt}</dd>
              <dt>Error</dt><dd>{f.error}</dd>
              <dt>Diagnosis</dt><dd>{f.diagnosis}</dd>
              <dt>Change</dt><dd>{f.change}</dd>
              <dt>Result</dt><dd>{f.result}</dd>
            </dl>
          ))}
        </section>
      </div>
      <section className="panel">
        <h2>Execution log</h2>
        <pre className="log">{logLines.join("\n")}</pre>
      </section>
    </>
  );
}

function ModelAnalytics() {
  const maxTokens = Math.max(...modelUsage.map((m) => m.tokens));
  return (
    <>
      <section className="panel">
        <h2>Usage by model</h2>
        {modelUsage.map((m) => (
          <div key={m.name} className="bar-row">
            <div className="bar-label"><span>{m.name}</span><span className="muted">{m.tier}</span></div>
            <div className="bar"><span style={{ width: `${(m.tokens / maxTokens) * 100}%` }} /></div>
            <div className="muted small">{m.calls} calls, {m.tokens.toLocaleString()} tokens, {m.seconds} s total</div>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Routing decisions</h2>
        <table className="table">
          <thead><tr><th>Task</th><th>Route</th><th>Reason</th></tr></thead>
          <tbody>
            {routingExamples.map((r) => (
              <tr key={r.task}><td>{r.task}</td><td>{r.route}</td><td className="muted">{r.reason}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

function Settings() {
  const [localFirst, setLocalFirst] = useState(true);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [timeout, setTimeoutSec] = useState(120);
  return (
    <section className="panel">
      <h2>Routing and correction</h2>
      <div className="form">
        <label className="check">
          <input type="checkbox" checked={localFirst} onChange={(e) => setLocalFirst(e.target.checked)} />
          Use the local model for simple and private tasks
        </label>
        <label>Maximum correction attempts
          <input type="number" min={1} max={10} value={maxAttempts}
            onChange={(e) => setMaxAttempts(Number(e.target.value))} />
        </label>
        <label>Sandbox timeout (seconds)
          <input type="number" min={10} max={600} value={timeout}
            onChange={(e) => setTimeoutSec(Number(e.target.value))} />
        </label>
        <label>Spending limit
          <input value="₹0 (free tiers only)" disabled readOnly />
        </label>
        <p className="muted small">Changes here are not saved yet. Saving arrives with the Spring Boot API.</p>
      </div>
    </section>
  );
}

export default function App() {
  const [section, setSection] = useState<SectionId>("overview");
  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const [projectBusy, setProjectBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const active = projects.find((p) => p.id === activeId) ?? projects[0];
  const page = sectionMeta[section];

  useEffect(() => {
    let cancelled = false;

    async function loadProjects() {
      try {
        setLoading(true);
        setError("");

        const result = await getProjects();

        if (!cancelled) {
          setProjects(result);
          setActiveId(result[0]?.id ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load projects."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  const addProject = async (name: string, description: string) => {
    try {
      setCreating(true);
      setError("");

      const created = await createProjectRequest({
        name,
        description,
      });

      setProjects((prev) => [created, ...prev]);
      setActiveId(created.id);
      setSection("overview");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create project."
      );
      throw err;
    } finally {
      setCreating(false);
    }
  };

  const runProjectAction = async (
    action: () => Promise<ApiProject>,
    successMessage: string,
  ) => {
    try {
      setProjectBusy(true);
      setActionError("");
      setActionMessage("");

      const updated = await action();

      setProjects((previous) =>
        previous.map((project) =>
          project.id === updated.id ? updated : project
        )
      );

      setActionMessage(successMessage);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Project action failed."
      );
    } finally {
      setProjectBusy(false);
    }
  };

  const updateProject = (
    id: string,
    name: string,
    description: string,
  ) =>
    runProjectAction(
      () => updateProjectRequest(id, { name, description }),
      "Project details updated successfully.",
    );

  const archiveProject = (id: string) =>
    runProjectAction(
      () => archiveProjectRequest(id),
      "Project archived successfully.",
    );

  const restoreProject = (id: string) =>
    runProjectAction(
      () => restoreProjectRequest(id),
      "Project restored successfully.",
    );

  const deleteProject = async (id: string) => {
    try {
      setProjectBusy(true);
      setActionError("");
      setActionMessage("");

      await deleteProjectRequest(id);

      const remaining = projects.filter((project) => project.id !== id);
      setProjects(remaining);

      if (activeId === id) {
        setActiveId(remaining[0]?.id ?? null);
      }

      setActionMessage("Project permanently deleted.");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not delete project."
      );
    } finally {
      setProjectBusy(false);
    }
  };

  const openProject = (id: string) => {
    setActiveId(id);
    setSection("overview");
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span>conBuildAI</span>
          <span className="brand-version">ENGINEERING WORKSPACE</span>
        </div>

        <nav aria-label="Main navigation">
          <div className="nav-caption">WORKSPACE</div>
          {sections.slice(0, 2).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={section === id ? "active" : ""}
              onClick={() => setSection(id)}
              aria-current={section === id ? "page" : undefined}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}

          <div className="nav-caption">DEVELOPMENT</div>
          {sections.slice(2, 4).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={section === id ? "active" : ""}
              onClick={() => setSection(id)}
              aria-current={section === id ? "page" : undefined}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}

          <div className="nav-caption">SYSTEM</div>
          {sections.slice(4).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={section === id ? "active" : ""}
              onClick={() => setSection(id)}
              aria-current={section === id ? "page" : undefined}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="content">
        <header className="workspace-header">
          <div className="workspace-context">
            <span className="workspace-eyebrow">{page.eyebrow}</span>
            <span className="workspace-separator">/</span>
            <span>{page.title}</span>
          </div>

          <div className="workspace-indicators">
            <span className="prototype-indicator">
              <span className="prototype-dot" />
              Development
            </span>
          </div>
        </header>

        <div className="notice" role="status">
          <strong>Development preview.</strong>{" "}
          Project management is connected to the backend.
          Agent orchestration, code generation and QA are still demonstrations.
        </div>

        <div className="page-intro">
          <div>
            <span className="page-eyebrow">{page.eyebrow}</span>
            <h1>
              {section === "overview" && active
                ? active.name
                : page.title}
            </h1>
            <p className="muted">
              {section === "overview" && active
                ? active.description
                : page.description}
            </p>
          </div>
        </div>

        {section === "overview" && (
          loading ? (
            <section className="panel">
              <p className="muted">Loading project information...</p>
            </section>
          ) : active ? (
            <ProjectOverview
              project={active}
              busy={projectBusy}
              message={actionMessage}
              error={actionError}
              onUpdate={updateProject}
              onArchive={archiveProject}
              onRestore={restoreProject}
              onDelete={deleteProject}
            />
          ) : (
            <section className="panel">
              <h2>No projects available</h2>
              <p className="muted">Create your first project to get started.</p>
              <button
                className="btn primary"
                onClick={() => setSection("projects")}
              >
                <Plus size={16} /> Create project
              </button>
            </section>
          )
        )}

        {section === "projects" && (
          <>
            <Projects
              onAdd={addProject}
              creating={creating}
              error={error}
            />

            <ProjectManagement
  projects={projects}
  onOpen={openProject}
  loading={loading}
  busy={projectBusy}
/>

            {actionMessage && (
              <p className="notice" role="status">{actionMessage}</p>
            )}

            {actionError && (
              <p className="muted" role="alert">{actionError}</p>
            )}
          </>
        )}

        {section === "agents" && <AgentWorkspace />}
        {section === "code" && <CodeWorkspace />}
        {section === "qa" && <QualityAssurance />}
        {section === "models" && <ModelAnalytics />}
        {section === "settings" && <Settings />}
      </main>
    </div>
  );
}