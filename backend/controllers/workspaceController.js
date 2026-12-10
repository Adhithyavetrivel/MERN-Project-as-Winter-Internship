import { recordActivity } from "../services/activityService.js";
import mongoose from "mongoose";
import Team from "../model/team.js";
import Project from "../model/project.js";
import User from "../model/user.js";
import Task from "../model/task.js";
import { fail, text } from "../middleware/validation.js";

function identifier(value) {
  if (typeof value !== "string" || !mongoose.isObjectIdOrHexString(value)) fail(400, "Invalid ID.");
  return value.toLowerCase();
}

function string(value) {
  if (typeof value !== "string") fail(400, "Expected text.");
  return text(value);
}

function date(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail(400, "Use YYYY-MM-DD dates.");
  const parsed = new Date(value);
  if (Number.isNaN(+parsed) || parsed.toISOString().slice(0, 10) !== value) fail(400, "Invalid date.");
  return parsed;
}

function memberIds(values) {
  if (!Array.isArray(values) || values.length > 200) fail(400, "Provide up to 200 member IDs.");
  const ids = values.map(identifier);
  if (new Set(ids).size !== ids.length) fail(400, "A team member can only be added once.");
  return ids;
}

export async function teamScope(req) {
  return req.role === "admin" ? {} : { $or: [{ leader: req.user.id }, { members: req.user.id }] };
}

export async function projectScope(req) {
  if (req.role === "admin") return {};
  const teams = await Team.distinct("_id", await teamScope(req));
  return { $or: [{ manager: req.user.id }, { team: { $in: teams } }] };
}

const teamFields = { name: string, leader: identifier, members: memberIds };
const projectFields = { name: string, description: string, startDate: date, endDate: date,
  manager: identifier, team: identifier, status: string };

function input(body, allowed) {
  if (!body || typeof body !== "object" || Array.isArray(body) || !Object.keys(body).length) {
    fail(400, "Provide at least one field.");
  }
  return Object.fromEntries(Object.entries(body).map(([key, value]) => {
    if (!Object.hasOwn(allowed, key)) fail(400, `Unsupported field: ${key}.`);
    return [key, allowed[key](value)];
  }));
}

async function validateTeam(team) {
  const ids = [...new Set([String(team.leader), ...team.members.map(String)])];
  if (await User.countDocuments({ _id: { $in: ids }, active: { $ne: false } }) !== ids.length) {
    fail(400, "Choose active users for the team.");
  }
}

async function validateProject(project, req) {
  if (project.endDate < project.startDate) fail(400, "End date must follow the start date.");
  if (!await Team.exists({ _id: project.team, ...(await teamScope(req)) })) fail(400, "Choose an accessible team.");
  if (!await User.exists({ _id: project.manager, role: { $in: ["manager", "admin"] }, active: { $ne: false } })) {
    fail(400, "Choose an active project manager.");
  }
  if (req.role === "manager" && String(project.manager) !== req.user.id) fail(403, "You can only manage your own projects.");
}

async function teamDetails(teams) {
  const ids = teams.flatMap((team) => [team.leader, ...team.members]);
  const people = await User.find({ _id: { $in: ids } }).select("name");
  const names = new Map(people.map((user) => [user.id, user.name]));
  return teams.map((team) => ({
    ...team.toJSON(),
    leaderName: names.get(String(team.leader)),
    memberNames: team.members.map((id) => names.get(String(id))).filter(Boolean)
  }));
}

async function projectDetails(projects) {
  const counts = await Task.aggregate([
    { $match: { project: { $in: projects.map((project) => project._id) } } },
    { $group: { _id: "$project", total: { $sum: 1 },
      completed: { $sum: { $cond: [{ $eq: ["$taskStatus", "Completed"] }, 1, 0] } } } }
  ]);
  const byProject = new Map(counts.map((count) => [String(count._id), count]));
  return projects.map((project) => {
    const count = byProject.get(project.id);
    return { ...project.toJSON(), progress: count ? Math.round(100 * count.completed / count.total) : 0 };
  });
}

async function workspaceActivity(req, model, record, previous) {
  const isTeam = model === Team;
  const action = previous ? "updated" : "created";
  const label = isTeam ? "Team" : "Project";
  const message = !isTeam && previous && previous.status !== record.status
    ? `Project moved to ${record.status}: ${record.name}`
    : `${label} ${action}: ${record.name}`;
  const recipients = isTeam && previous ? [previous.leader, ...previous.members] : [];
  await recordActivity(req, {
    type: `${label.toLowerCase()}.${action}`, message, recipients,
    team: isTeam ? record.id : record.team,
    previousTeam: isTeam ? undefined : previous?.team
  });
}

export function workspaceHandlers({ model, fields, scope, validate, details, beforeDelete }) {
  async function find(req, editing = false) {
    const filter = editing && model === Project && req.role === "manager"
      ? { manager: req.user.id }
      : await scope(req);
    const record = await model.findOne({ ...filter, _id: req.params.id });
    if (!record) fail(404, "Record not found.");
    return record;
  }

  return {
    async list(req, res) {
      const records = await model.find(await scope(req)).sort({ name: 1 });
      res.json(details ? await details(records) : records);
    },
    async get(req, res) {
      const record = await find(req);
      res.json(details ? (await details([record]))[0] : record);
    },
    async create(req, res) {
      const record = new model(input(req.body, fields));
      await record.validate();
      await validate(record, req);
      await record.save();
      await workspaceActivity(req, model, record);
      res.status(201).json(record);
    },
    async update(req, res) {
      const record = await find(req, true);
      const previous = record.toObject();
      record.set(input(req.body, fields));
      await record.validate();
      await validate(record, req);
      await record.save();
      await workspaceActivity(req, model, record, previous);
      res.json(record);
    },
    async remove(req, res) {
      const record = await find(req, true);
      await beforeDelete(record);
      await record.deleteOne();
      res.sendStatus(204);
    }
  };
}

export const teams = workspaceHandlers({
  model: Team, fields: teamFields, scope: teamScope, validate: validateTeam, details: teamDetails,
  async beforeDelete(team) {
    if (await Project.exists({ team: team.id })) fail(409, "Move or remove the team's projects first.");
  }
});

export const projects = workspaceHandlers({
  model: Project, fields: projectFields, scope: projectScope, validate: validateProject,
  details: projectDetails,
  async beforeDelete(project) {
    if (await Task.exists({ project: project.id })) fail(409, "Move or remove the project's tasks first.");
  }
});
