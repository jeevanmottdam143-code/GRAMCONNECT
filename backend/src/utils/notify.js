import Notification from "../models/Notification.js";

// Never let a notification failure break the main workflow
export async function notify(userId, { event, message, complaintId = "", type = "INFO" }) {
  if (!userId) return;
  try {
    await Notification.create({ user: userId, event, message, complaintId, type });
  } catch (error) {
    console.error("Notification error:", error.message);
  }
}
