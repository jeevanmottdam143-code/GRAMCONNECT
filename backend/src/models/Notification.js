import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, default: "INFO" },
    complaintId: { type: String, default: "" },
    // Machine-readable event so the client can translate the text
    event: { type: String, default: "" },
    message: { type: String, default: "" },
    read: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
