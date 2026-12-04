
export type ProjectStatus = "ACTIVE" | "ARCHIVED";

export interface ApiProject {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectRequest {
  name: string;
  description: string;
}

export interface UpdateProjectRequest {
  name: string;
  description: string;
}

const API_BASE = "/api/v1/projects";

async function request<T>(
  path: string = "",
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const responseText = await response.text();

  if (!response.ok) {
    let message = responseText || `Request failed with HTTP ${response.status}`;

    try {
      const parsed = JSON.parse(responseText);
      message = parsed.error || parsed.message || message;
    } catch {
      // Keep the original response text.
    }

    throw new Error(message);
  }

  if (!responseText) {
    return undefined as T;
  }

  return JSON.parse(responseText) as T;
}

export function getProjects(): Promise<ApiProject[]> {
  return request<ApiProject[]>();
}

export function getProject(id: string): Promise<ApiProject> {
  return request<ApiProject>(`/${id}`);
}

export function createProject(
  project: CreateProjectRequest
): Promise<ApiProject> {
  return request<ApiProject>("", {
    method: "POST",
    body: JSON.stringify(project),
  });
}

export function updateProject(
  id: string,
  project: UpdateProjectRequest
): Promise<ApiProject> {
  return request<ApiProject>(`/${id}`, {
    method: "PUT",
    body: JSON.stringify(project),
  });
}

export function archiveProject(id: string): Promise<ApiProject> {
  return request<ApiProject>(`/${id}/archive`, {
    method: "PATCH",
  });
}

export function restoreProject(id: string): Promise<ApiProject> {
  return request<ApiProject>(`/${id}/restore`, {
    method: "PATCH",
  });
}

export function deleteProject(id: string): Promise<void> {
  return request<void>(`/${id}`, {
    method: "DELETE",
  });
}
