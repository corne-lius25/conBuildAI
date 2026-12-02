import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  BarChart3, Bot, Check, Circle, Code2, FolderKanban, LayoutDashboard,
  Loader2, Play, Plus, Settings as SettingsIcon, ShieldCheck, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  agentSeed, files, fixes, logLines, modelUsage, projectSeed,
  routingExamples, stages, tests,
} from "./data";
import type { Agent, Project, Status } from "./data";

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

function StatusIcon({ status }: { status: Status }) {
  if (status === "done") return <Check size={14} aria-label="Done" />;
  if (status === "running") return <Loader2 size={14} className="spin" aria-label="Running" />;
  if (status === "failed") return <X size={14} aria-label="Failed" />;
  return <Circle size={10} aria-label="Queued" />;
}

function Pipeline({ index }: { index: number }) {
  return (
    <ol className="pipeline">
      {stages.map((stage, i) => {
        const state = i < index ? "done" : i === index ? "running" : "queued";
        return (
          <li key={stage} className={`stage ${state}`}>
            <span className="node"><StatusIcon status={state} /></span>
            <span className="stage-name">{stage}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Overview({ project }: { project: Project }) {
  const done = project.stageIndex >= 6;
  return (
    <>
      <header className="page-head">
        <h1>{project.name}</h1>
        <p className="muted">{project.prompt}</p>
      </header>
      <section className="panel">
        <h2>Pipeline</h2>
        <Pipeline index={project.stageIndex} />
        <p className="muted small">
          {done ? "All stages finished." : `Current stage: ${stages[project.stageIndex]}.`}
        </p>
      </section>
      <div className="grid-2">
        <section className="panel">
          <h2>Latest test run</h2>
          <dl className="facts">
            <dt>Tests passed</dt><dd>{tests.filter((t) => t.passed).length} of {tests.length}</dd>
            <dt>Correction attempts</dt><dd>{fixes.length}</dd>
            <dt>Agents used</dt><dd>{agentSeed.length}</dd>
            <dt>Cloud calls</dt><dd>{modelUsage[0].calls} (free tier)</dd>
          </dl>
        </section>
        <section className="panel">
          <h2>Execution log</h2>
          <pre className="log">{logLines.slice(0, 5).join("\n")}</pre>
        </section>
      </div>
    </>
  );
}

function Projects({ projects, onAdd, onOpen }: {
  projects: Project[];
  onAdd: (name: string, prompt: string) => void;
  onOpen: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !prompt.trim()) return;
    onAdd(name.trim(), prompt.trim());
    setName("");
    setPrompt("");
  };
  return (
    <>
      <header className="page-head"><h1>Projects</h1></header>
      <section className="panel">
        <h2>New project</h2>
        <form onSubmit={submit} className="form">
          <label>Project name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Student management system" />
          </label>
          <label>Describe the application
            <textarea rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)}
              placeholder="Build a student management system with login, registration and an admin dashboard." />
          </label>
          <button className="btn primary" type="submit" disabled={!name.trim() || !prompt.trim()}>
            <Plus size={16} /> Create project
          </button>
        </form>
      </section>
      <section className="panel">
        <h2>All projects</h2>
        <table className="table">
          <thead><tr><th>Name</th><th>Stage</th><th>Updated</th><th /></tr></thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.stageIndex >= 6 ? "Finished" : stages[p.stageIndex]}</td>
                <td className="muted">{p.updated}</td>
                <td><button className="btn" onClick={() => onOpen(p.id)}>Open</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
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
      <header className="page-head row">
        <div>
          <h1>Agent workspace</h1>
          <p className="muted">Agents run one at a time and pass structured results forward.</p>
        </div>
        <button className="btn primary" onClick={start} disabled={running}>
          <Play size={16} /> {running ? "Running simulation" : "Replay simulation"}
        </button>
      </header>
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
    <>
      <header className="page-head"><h1>Code workspace</h1></header>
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
    </>
  );
}

function QualityAssurance() {
  return (
    <>
      <header className="page-head"><h1>Quality assurance</h1></header>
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
      <header className="page-head">
        <h1>Model analytics</h1>
        <p className="muted">Cost is measured in tokens, free-tier quota and time, because the budget is ₹0.</p>
      </header>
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
    <>
      <header className="page-head"><h1>Settings</h1></header>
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
    </>
  );
}

export default function App() {
  const [section, setSection] = useState<SectionId>("overview");
  const [projects, setProjects] = useState<Project[]>(projectSeed);
  const [activeId, setActiveId] = useState(projectSeed[0].id);
  const active = projects.find((p) => p.id === activeId) ?? projects[0];

  const addProject = (name: string, prompt: string) => {
    const id = `p${Date.now()}`;
    setProjects((prev) => [{ id, name, prompt, stageIndex: 0, updated: "Just now" }, ...prev]);
    setActiveId(id);
    setSection("overview");
  };
  const openProject = (id: string) => {
    setActiveId(id);
    setSection("overview");
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">conBuildAI</div>
        <nav aria-label="Main">
          {sections.map(({ id, label, icon: Icon }) => (
            <button key={id} className={section === id ? "active" : ""} onClick={() => setSection(id)}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>
      </aside>
      <main className="content">
        <div className="notice">Simulated data. This interface is not connected to the backend yet.</div>
        {section === "overview" && <Overview project={active} />}
        {section === "projects" && <Projects projects={projects} onAdd={addProject} onOpen={openProject} />}
        {section === "agents" && <AgentWorkspace />}
        {section === "code" && <CodeWorkspace />}
        {section === "qa" && <QualityAssurance />}
        {section === "models" && <ModelAnalytics />}
        {section === "settings" && <Settings />}
      </main>
    </div>
  );
}
