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

async function taskFields(body) {
  const values = readFields(body, fields);
  if (values.assignedEmployee && !await User.exists({ _id: values.assignedEmployee })) {
    fail(400, "Assignee does not exist.");
  }
  return values;
}

export async function createTask(req, res) {
  try {
    const values = await taskFields(req.body);
    if (req.file) {
      values.attachment = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.detectedMimeType
      };
    }
    const task = await Task.create(values);
    res.status(201).json({ success: true, task });
  } catch (error) {
    if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});
    throw error;
  }
}

export async function listTasks(req, res) {
  res.json(await Task.find().sort({ createdAt: -1 }));
}

export async function getTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) fail(404, "Task not found.");
  res.json(task);
}

export async function updateTask(req, res) {
  const values = await taskFields(req.body);
  const task = await Task.findByIdAndUpdate(req.params.id, { $set: values }, {
    returnDocument: "after", runValidators: true
  });
  if (!task) fail(404, "Task not found.");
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
