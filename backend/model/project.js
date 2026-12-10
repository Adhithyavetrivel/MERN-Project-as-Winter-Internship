import mongoose from "mongoose";

export const projectStatuses = ["Planning", "Active", "On Hold", "Completed"];

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 4000 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
  status: { type: String, enum: projectStatuses, default: "Planning" }
}, { timestamps: true });

projectSchema.index({ team: 1 });
projectSchema.index({ manager: 1 });

export default mongoose.model("Project", projectSchema);
