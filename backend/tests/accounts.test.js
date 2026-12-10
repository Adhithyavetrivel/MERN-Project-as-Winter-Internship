import { afterAll, beforeAll, expect, jest, test } from "@jest/globals";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

jest.unstable_mockModule("../config/cloudinaryConfig.js", () => ({
  destroyImage: jest.fn(),
  uploadImage: jest.fn(),
  uploadProfileImage: jest.fn(),
  default: { uploader: { upload: jest.fn(), destroy: jest.fn() } }
}));

const { default: app } = await import("../app.js");
const { default: User } = await import("../model/user.js");
const credentials = { name: "Employee Test", email: "employee@example.com", password: "password-123" };
let database;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret-isolated-from-production";
  database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri());
  await User.init();
});

afterAll(async () => {
  await mongoose.disconnect();
  await database?.stop();
});

test("registration establishes a cookie session, rejects duplicate accounts, and supports logout", async () => {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({ ...credentials, role: "admin" }).expect(400);
  const signup = await agent.post("/api/auth/register").send(credentials).expect(201);
  expect(signup.headers["set-cookie"][0]).toMatch(/HttpOnly/);
  expect(signup.headers["set-cookie"][0]).toMatch(/SameSite=Lax/);
  expect(signup.body.token).toBeUndefined();
  expect(signup.body.user.password).toBeUndefined();
  expect(signup.body.user.role).toBe("employee");
  await agent.post("/api/auth/register").send(credentials).expect(409);
  await agent.get("/api/auth/me").expect(200);
  await agent.get("/api/users").expect(403);
  await agent.post("/api/auth/logout").expect(204);
  await agent.get("/api/auth/me").expect(401);
});

test("login and protected routes reject invalid credentials and cookies", async () => {
  const account = { ...credentials, email: "login@example.com" };
  await User.create(account);
  const agent = request.agent(app);
  await agent.get("/api/auth/me").expect(401);
  await request(app).get("/api/auth/me").set("Cookie", "pulseworks_session=invalid").expect(401);
  await agent.post("/api/auth/login").send({ email: account.email, password: "incorrect-password" }).expect(401);
  await agent.post("/api/auth/login").send({ email: account.email, password: account.password }).expect(200);
  await agent.get("/api/auth/me").expect(200);
});

test("admin can create, read, update, deactivate, and delete a user", async () => {
  const admin = { ...credentials, email: "admin@example.com", role: "admin" };
  await User.create(admin);
  const agent = request.agent(app);
  await agent.post("/api/auth/login").send({ email: admin.email, password: admin.password }).expect(200);
  const manager = { ...credentials, email: "manager@example.com", role: "manager" };
  await agent.post("/api/users").send({ ...manager, email: "invalid" }).expect(400);
  const created = await agent.post("/api/users").send(manager).expect(201);
  const id = created.body._id;
  expect(created.body.password).toBeUndefined();
  await agent.post("/api/users").send(manager).expect(409);
  await agent.get("/api/users").expect(200);
  await agent.get(`/api/users/${id}`).expect(200);
  const updated = await agent.put(`/api/users/${id}`).send({ name: "New Name", active: false }).expect(200);
  expect(updated.body.name).toBe("New Name");
  expect(updated.body.active).toBe(false);
  await request(app).post("/api/auth/login").send({ email: manager.email, password: manager.password }).expect(401);
  await agent.delete(`/api/users/${id}`).expect(204);
  await agent.get(`/api/users/${id}`).expect(404);
});

test("summarization authenticates, validates input, handles provider failure, and rate limits", async () => {
  const account = { ...credentials, email: "summaries@example.com" };
  await User.create(account);
  const agent = request.agent(app);
  const payload = { description: "Write a report about project progress." };
  await agent.post("/api/ai/summarize").send(payload).expect(401);
  await agent.post("/api/auth/login").send({ email: account.email, password: account.password }).expect(200);
  await agent.post("/api/ai/summarize").send({ description: "  " }).expect(400);

  process.env.GEMINI_API_KEY = "mock-provider-key";
  process.env.GEMINI_MODEL = "mock-model";
  const provider = jest.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ candidates: [{ content: { parts: [{ text: "Report progress." }] } }] }))
    .mockImplementation(async () => new Response(null, { status: 500 }));

  try {
    await agent.post("/api/ai/summarize").send(payload).expect(200, { summary: "Report progress." });
    expect(provider.mock.calls[0][1].headers["x-goog-api-key"]).toBe("mock-provider-key");
    for (let attempt = 0; attempt < 3; attempt++) {
      await agent.post("/api/ai/summarize").send(payload).expect(502);
    }
    await agent.post("/api/ai/summarize").send(payload).expect(429);
  } finally {
    provider.mockRestore();
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
  }
});

test("workspace roles limit task modification and receive persisted activity", async () => {
  const admin = await User.create({ ...credentials, email: "workflow-admin@example.com", role: "admin" });
  const manager = await User.create({ ...credentials, email: "workflow-manager@example.com", role: "manager" });
  const employee = await User.create({ ...credentials, email: "workflow-employee@example.com" });
  const outsider = await User.create({ ...credentials, email: "workflow-outsider@example.com" });
  async function signIn(user) {
    const agent = request.agent(app);
    await agent.post("/api/auth/login").send({ email: user.email, password: credentials.password }).expect(200);
    return agent;
  }
  const [adminSession, managerSession, employeeSession, outsiderSession] = await Promise.all(
    [admin, manager, employee, outsider].map(signIn)
  );
  const teamBody = { name: "Workflow team", leader: manager.id, members: [employee.id] };
  await adminSession.post("/api/teams").send({ ...teamBody, members: [employee.id, employee.id] }).expect(400);
  const team = await adminSession.post("/api/teams").send(teamBody).expect(201);
  const project = await managerSession.post("/api/projects").send({
    name: "Workflow project", description: "Verify workspace permissions.",
    team: team.body._id, manager: manager.id, startDate: "2030-01-01", endDate: "2030-01-10"
  }).expect(201);
  const taskBody = {
    taskTitle: "Workflow task", description: "Complete the workflow.", project: project.body._id,
    assignedEmployee: employee.id, dueDate: "2030-01-05", priority: "High"
  };
  await managerSession.post("/api/tasks").send({ ...taskBody, assignedEmployee: outsider.id }).expect(400);
  await employeeSession.post("/api/tasks").send(taskBody).expect(403);
  const task = await managerSession.post("/api/tasks").send(taskBody).expect(201);
  const path = `/api/tasks/${task.body.task._id}`;
  await outsiderSession.get(path).expect(404);
  await managerSession.delete(path).expect(403);
  await employeeSession.put(path).send({ priority: "Low" }).expect(403);
  await employeeSession.put(path).send({ taskStatus: "Completed" }).expect(200);
  await employeeSession.post(`${path}/comments`).send({ message: "Completed the workflow." }).expect(201);
  const progress = await managerSession.get(`/api/projects/${project.body._id}`).expect(200);
  expect(progress.body.progress).toBe(100);
  const inbox = await employeeSession.get("/api/notifications").expect(200);
  expect(inbox.body.filter((event) => event.type === "task.created")).toHaveLength(1);
  const managerInbox = await managerSession.get("/api/notifications").expect(200);
  expect(managerInbox.body.some((event) => event.type === "task.comment")).toBe(true);
  await outsiderSession.get("/api/notifications").expect(200, []);
});
