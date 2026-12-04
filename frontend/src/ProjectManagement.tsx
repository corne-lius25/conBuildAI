
import { useState } from "react";
import type { FormEvent } from "react";
import { Archive, Check, Pencil, RotateCcw, Trash2, X } from "lucide-react";
import type { ApiProject } from "./api/projects";

type ProjectActions = {
  onUpdate: (id: string, name: string, description: string) => Promise<void>;
  onArchive: (id: string) => Promise<void>;
  onRestore: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

type OverviewProps = ProjectActions & {
  project: ApiProject;
  busy: boolean;
  message: string;
  error: string;
};

export function ProjectOverview({
  project,
  busy,
  message,
  error,
  onUpdate,
  onArchive,
  onRestore,
  onDelete,
}: OverviewProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    if (!name.trim()) return;

    try {
  await onUpdate(project.id, name.trim(), description.trim());
  setEditing(false);
} catch {
  // Keep the editor open if the update fails.
  // The parent component is responsible for displaying the error.
}
  };

  const remove = () => {
    if (
      window.confirm(
        `Permanently delete "${project.name}"? This action cannot be undone.`
      )
    ) {
      void onDelete(project.id);
    }
  };

  return (
    <section className="panel">
      <div className="page-actions">
        <h2>Project information</h2>
        {!editing && (
          <button
            className="btn"
            type="button"
            onClick={() => {
              setName(project.name);
              setDescription(project.description ?? "");
              setEditing(true);
            }}
            disabled={busy}
          >
            <Pencil size={15} /> Edit
          </button>
        )}
      </div>

      {editing ? (
        <form className="form" onSubmit={submit}>
          <label>
            Project name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
              required
            />
          </label>

          <label>
            Description
            <textarea
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={5000}
            />
          </label>

          <div className="page-actions">
            <button
              className="btn primary"
              type="submit"
              disabled={busy || !name.trim()}
            >
              <Check size={15} /> {busy ? "Saving..." : "Save changes"}
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => setEditing(false)}
              disabled={busy}
            >
              <X size={15} /> Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <dl className="facts">
            <dt>Project ID</dt>
            <dd className="mono">{project.id}</dd>
            <dt>Status</dt>
            <dd>{project.status}</dd>
            <dt>Created</dt>
            <dd>{new Date(project.createdAt).toLocaleString()}</dd>
            <dt>Last updated</dt>
            <dd>{new Date(project.updatedAt).toLocaleString()}</dd>
          </dl>

          <h3>Description</h3>
          <p>{project.description || "No description provided."}</p>
        </>
      )}

      <div className="divider" />

      <h3>Project actions</h3>
      <div className="page-actions">
        {project.status === "ACTIVE" ? (
          <button
            className="btn"
            type="button"
            onClick={() => void onArchive(project.id)}
            disabled={busy || editing}
          >
            <Archive size={15} /> Archive project
          </button>
        ) : (
          <button
            className="btn primary"
            type="button"
            onClick={() => void onRestore(project.id)}
            disabled={busy || editing}
          >
            <RotateCcw size={15} /> Restore project
          </button>
        )}

        <button
          className="btn danger"
          type="button"
          onClick={remove}
          disabled={busy || editing}
        >
          <Trash2 size={15} /> Delete permanently
        </button>
      </div>

      {busy && <p className="muted" role="status">Processing project action...</p>}
      {message && <p className="notice" role="status">{message}</p>}
      {error && <p className="muted" role="alert">{error}</p>}

      <div className="notice">
        Project management is connected to the backend. Generation and execution
        are not yet connected.
      </div>
    </section>
  );
}
type ProjectsProps = {
  projects: ApiProject[];
  onOpen: (id: string) => void;
  loading: boolean;
  busy: boolean;
};

export function ProjectManagement({
  projects,
  onOpen,
  loading,
  busy,
}: ProjectsProps)  {
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "ARCHIVED">("ALL");

  const visibleProjects = projects.filter((project) =>
    filter === "ALL" ? true : project.status === filter
  );

  return (
    <section className="panel">
      <div className="page-actions">
        <h2>All projects</h2>
        <div className="page-actions">
          {(["ALL", "ACTIVE", "ARCHIVED"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={filter === value ? "btn primary" : "btn"}
              onClick={() => setFilter(value)}
            >
              {value === "ALL" ? "All" : value === "ACTIVE" ? "Active" : "Archived"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="muted">Loading projects...</p>
      ) : visibleProjects.length === 0 ? (
        <p className="muted">
          No {filter === "ALL" ? "" : filter.toLowerCase() + " "}projects found.
        </p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Updated</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {visibleProjects.map((project) => (
              <tr key={project.id}>
                <td>{project.name}</td>
                <td>{project.status}</td>
                <td className="muted">
                  {new Date(project.updatedAt).toLocaleString()}
                </td>
                <td>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => onOpen(project.id)}
                    disabled={busy}
                  >
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
