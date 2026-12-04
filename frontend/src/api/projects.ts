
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

const API_BASE = "/api/v1/projects";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      body || `Request failed with HTTP ${response.status}`
    );
  }

  return response.json() as Promise<T>;
}

export async function getProjects(): Promise<ApiProject[]> {
  const response = await fetch(API_BASE);
  return handleResponse<ApiProject[]>(response);
}

export async function createProject(
  project: CreateProjectRequest
): Promise<ApiProject> {
  const response = await fetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(project),
  });

  return handleResponse<ApiProject>(response);
}
