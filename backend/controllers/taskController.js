import { enumFilter, listRecords, searchFilter } from "../services/listQuery.js";
import { recordActivity } from "../services/activityService.js";
import Project from "../model/project.js";
import Team from "../model/team.js";
import Task from "../model/task.js";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import User from "../model/user.js";
import { fail, readFields, text } from "../middleware/validation.js";

const fields = {
  taskTitle: text,
  description: text,
  assignedEmployee(value) {
    if (!mongoose.isObjectIdOrHexString(value)) fail(400, "Choose a valid assignee.");
    return value.toLowerCase();
  },
  project(value) {
    if (value === "") return null;
    if (!mongoose.isObjectIdOrHexString(value)) fail(400, "Choose a valid project.");
    return value.toLowerCase();
  },
  priority: text,
  dueDate(value) {
    const date = new Date(value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) {
      fail(400, "Provide a valid due date in YYYY-MM-DD format.");
    }
    return date;
  },
  taskStatus: text
};

async function taskFields(body, req, current) {
  const values = readFields(body, fields);
  if (values.assignedEmployee && !await User.exists({ _id: values.assignedEmployee, active: { $ne: false } })) {
    fail(400, "Assignee does not exist.");
  }
  const changesProject = Object.hasOwn(values, "project");
  const projectId = changesProject ? values.project : current?.project;
  if (projectId && (!current || changesProject || values.assignedEmployee)) {
    const project = await Project.findOne({
      _id: projectId,
      ...(req.role === "admin" ? {} : { manager: req.user.id })
    });
    if (!project) fail(400, "Choose a project you manage.");
    const assignee = values.assignedEmployee || current?.assignedEmployee;
    if (!assignee || !await Team.exists({
      _id: project.team, $or: [{ members: assignee }, { leader: assignee }]
    })) fail(400, "Choose an assignee from the project team.");
  }
  return values;
}

async function taskScope(req) {
  if (req.role === "admin") return {};
  if (req.role === "manager") {
    const projects = await Project.distinct("_id", { manager: req.user.id });
    return { $or: [{ createdBy: req.user.id }, { assignedEmployee: req.user.id }, { project: { $in: projects } }] };
  }
  return { assignedEmployee: req.user.id };
}

async function requireTask(req) {
  const task = await Task.findOne({ _id: req.params.id, ...await taskScope(req) });
  if (!task) fail(404, "Task not found.");
  return task;
}

export async function createTask(req, res) {
  try {
    const values = await taskFields(req.body, req);
    if (req.file) {
      values.attachment = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.detectedMimeType
      };
    }
    const task = await Task.create({ ...values, createdBy: req.user.id });
    await recordActivity(req, { type: "task.created", message: `Task assigned: ${task.taskTitle}`,
      recipients: [task.assignedEmployee], project: task.project, includeTeam: false });
    res.status(201).json({ success: true, task });
  } catch (error) {
    if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
    throw error;
  }
}

export async function listTasks(req, res) {
  const { search, status, priority } = req.query;
  const filter = { $and: [
    await taskScope(req), searchFilter(search, ["taskTitle", "description"]),
    enumFilter(status, ["Pending", "In Progress", "In Review", "Completed"], "taskStatus"),
    enumFilter(priority, ["Low", "Medium", "High"], "priority")
  ] };
  return listRecords(req, res, Task, filter, { createdAt: -1 });
}

export async function getTask(req, res) {
  const task = await requireTask(req);
  res.json(task);
}

export async function updateTask(req, res) {
  const current = await requireTask(req);
  if (req.role === "employee" && Object.keys(req.body ?? {}).some((field) => field !== "taskStatus")) {
    fail(403, "Employees can only update task status.");
  }
  const values = req.role === "employee"
    ? readFields(req.body, { taskStatus: text })
    : await taskFields(req.body, req, current);
  const task = await Task.findOneAndUpdate({ _id: req.params.id, updatedAt: current.updatedAt, ...await taskScope(req) }, { $set: values }, {
    returnDocument: "after", runValidators: true
  });
  if (!task) fail(409, "Task changed. Reload and try again.");
  const reassigned = task.assignedEmployee !== current.assignedEmployee;
  const changed = (field) => String(task[field]) !== String(current[field]);
  const changesSchedule = ["taskStatus", "priority", "dueDate"].some(changed);
  if (reassigned || changesSchedule) {
    await recordActivity(req, { type: "task.updated", message: `Task updated: ${task.taskTitle}`,
      recipients: [task.assignedEmployee, current.assignedEmployee], project: task.project, includeTeam: changesSchedule });
  }
  res.json(task);
}

export async function deleteTask(req, res) {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) fail(404, "Task not found.");
  const filename = task.attachment?.filename;
  if (filename && /^[\w-]+\.[a-z]+$/.test(filename)) {
    await fs.unlink(path.resolve("uploads", filename)).catch((error) => {
      if (error.code !== "ENOENT") console.error("Attachment cleanup failed", error.code);
    });
  }
  res.sendStatus(204);
}

export async function addTaskComment(req, res) {
  const { message } = readFields(req.body, { message: text });
  if (message.length > 2000) fail(400, "Comments must be 2,000 characters or fewer.");
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, ...await taskScope(req) },
    { $push: { comments: { $each: [{ author: req.user.id, message }], $slice: -100 } } },
    { returnDocument: "after", runValidators: true }
  );
  if (!task) fail(404, "Task not found.");
  await recordActivity(req, {
    type: "task.comment", message: `New comment on ${task.taskTitle}`,
    recipients: [task.assignedEmployee, task.createdBy], project: task.project
  });
  res.status(201).json(task.comments.at(-1));
}
