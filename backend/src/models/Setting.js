import mongoose from "mongoose";

// Single-document system configuration (escalation deadlines in hours)
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "system", unique: true },
    wardDeadlineHours: { type: Number, default: 48, min: 1, max: 720 },
    panchayatDeadlineHours: { type: Number, default: 72, min: 1, max: 720 },
    departmentDeadlineHours: { type: Number, default: 168, min: 1, max: 2160 },
    autoEscalation: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);
