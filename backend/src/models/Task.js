import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  department: { type: String, default: "" },
  village: { type: String, default: "" },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  status: { type: String, enum: ["ASSIGNED", "INSPECTION", "RESOLVED"], default: "ASSIGNED" },
  inspectionRemarks: { type: String, default: "" },
  resolutionRemarks: { type: String, default: "" },
  history: [{ status: String, remarks: String, changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, changedAt: { type: Date, default: Date.now } }]
}, { timestamps: true });

export default mongoose.model("Task", taskSchema);
