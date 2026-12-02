// All values in this file are simulated placeholders, not measurements.
// They will be replaced by data from the Spring Boot API.

export type Status = "done" | "running" | "queued" | "failed";

export interface Project {
  id: string;
  name: string;
  prompt: string;
  stageIndex: number; // 0-5 = active stage, 6 = finished
  updated: string;
}
export interface Agent {
  id: string;
  name: string;
  task: string;
  model: string;
  status: Status;
  tokens: number;
  seconds: number;
}
export interface SourceFile {
  path: string;
  code: string;
}
export interface TestCase {
  suite: string;
  name: string;
  passed: boolean;
}
export interface ModelUsage {
  name: string;
  tier: "Local" | "Free cloud";
  calls: number;
  tokens: number;
  seconds: number;
}
export interface Fix {
  attempt: number;
  error: string;
  diagnosis: string;
  change: string;
  result: string;
}

export const stages = ["Generate", "Execute", "Test", "Diagnose", "Correct", "Retest"];

export const projectSeed: Project[] = [
  {
    id: "p1",
    name: "Student management system",
    prompt:
      "Build a student management system with authentication, student registration, an admin dashboard, a database, and an API.",
    stageIndex: 5,
    updated: "12 minutes ago",
  },
  {
    id: "p2",
    name: "Library booking API",
    prompt: "A REST API for reserving library rooms, with time-slot conflict checks.",
    stageIndex: 2,
    updated: "2 hours ago",
  },
  {
    id: "p3",
    name: "Expense tracker",
    prompt: "A personal expense tracker with categories and a monthly summary page.",
    stageIndex: 6,
    updated: "Yesterday",
  },
];

const CLOUD = "Gemini (free tier)";
const LOCAL = "Llama 3.2 1B (local)";

export const agentSeed: Agent[] = [
  { id: "a1", name: "Requirements and planning", task: "Extract requirements, build task list", model: CLOUD, status: "done", tokens: 2100, seconds: 6 },
  { id: "a2", name: "Architecture and database", task: "Define components and the schema", model: CLOUD, status: "done", tokens: 3400, seconds: 9 },
  { id: "a3", name: "Backend", task: "Generate API routes and validation", model: CLOUD, status: "done", tokens: 5200, seconds: 14 },
  { id: "a4", name: "Frontend", task: "Generate pages and forms", model: CLOUD, status: "done", tokens: 4800, seconds: 13 },
  { id: "a5", name: "Review", task: "Check requirements coverage and integration", model: LOCAL, status: "done", tokens: 1900, seconds: 21 },
  { id: "a6", name: "Correction", task: "Fix failures from test output", model: CLOUD, status: "done", tokens: 1700, seconds: 7 },
];

export const files: SourceFile[] = [
  {
    path: "backend/app/main.py",
    code: `from fastapi import FastAPI, HTTPException
from .models import Student, students

app = FastAPI(title="Student management")


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/students", status_code=201)
def create_student(student: Student) -> Student:
    if any(s.email == student.email for s in students):
        raise HTTPException(status_code=409, detail="Email already registered")
    students.append(student)
    return student
`,
  },
  {
    path: "backend/app/models.py",
    code: `from pydantic import BaseModel, EmailStr


class Student(BaseModel):
    name: str
    email: EmailStr
    course: str


# Placeholder in-memory store; the real run uses SQLite.
students: list[Student] = []
`,
  },
  {
    path: "backend/tests/test_students.py",
    code: `from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/health").status_code == 200


def test_create_student():
    body = {"name": "Asha", "email": "asha@example.com", "course": "MSc CS"}
    assert client.post("/students", json=body).status_code == 201
`,
  },
];

export const tests: TestCase[] = [
  { suite: "Build", name: "Dependencies install", passed: true },
  { suite: "Build", name: "Application starts", passed: true },
  { suite: "Runtime", name: "Health check responds", passed: true },
  { suite: "API", name: "Create student returns 201", passed: true },
  { suite: "API", name: "Duplicate email returns 409", passed: true },
  { suite: "Requirements", name: "Admin dashboard route exists", passed: true },
];

export const fixes: Fix[] = [
  {
    attempt: 1,
    error: "Duplicate email returned 201 instead of 409",
    diagnosis: "The create route did not check existing students.",
    change: "Added a duplicate email check in backend/app/main.py.",
    result: "Retest passed (6 of 6).",
  },
];

export const logLines = [
  "[sandbox] container started: no network, 512 MB memory, non-root user",
  "[build] pip install -r requirements.txt ... ok",
  "[run] uvicorn app.main:app on port 8000",
  "[test] pytest: 1 failed, 4 passed",
  "[diagnose] failure: test_duplicate_email",
  "[correct] patch applied to backend/app/main.py",
  "[test] pytest: 5 passed",
  "[sandbox] container removed",
];

export const modelUsage: ModelUsage[] = [
  { name: "Gemini (free tier)", tier: "Free cloud", calls: 14, tokens: 17200, seconds: 49 },
  { name: "Llama 3.2 1B (local)", tier: "Local", calls: 9, tokens: 6100, seconds: 88 },
];

export const routingExamples = [
  { task: "Classify requirement type", route: "Local", reason: "Short task, no quality risk" },
  { task: "Choose application architecture", route: "Free cloud", reason: "Needs stronger reasoning" },
  { task: "Review generated code", route: "Local", reason: "Cheap check, can be re-run" },
  { task: "Fix failing test", route: "Free cloud", reason: "Needs code understanding" },
];
