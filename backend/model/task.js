import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    }
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    taskTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000
    },
    assignedEmployee: {
      type: String,
      required: true
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", index: true },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
      required: true
    },
    dueDate: {
      type: Date,
      required: true
    },
    taskStatus: {
      type: String,
      enum: ["Pending", "In Progress", "In Review", "Completed"],
      default: "Pending",
      required: true
    },
    comments: [{
      author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      message: { type: String, required: true, maxlength: 2000 },
      createdAt: { type: Date, default: Date.now }
    }],
    attachment: {
      type: attachmentSchema,
      default: null
    }
  },
  { timestamps: true }
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
