import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
  type: { type: String, required: true },
  message: { type: String, required: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  targetTeam: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
  recipients: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: { createdAt: true, updatedAt: false } });

activitySchema.index({ recipients: 1, createdAt: -1 });
export default mongoose.model("Activity", activitySchema);
