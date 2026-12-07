import Task from "../models/Task.js";
import User from "../models/User.js";

export async function listTasks(req, res) {
  const filter = req.user.role === "DEPARTMENT_OFFICER"
    ? { assignedBy: req.user._id }
    : { assignedTo: req.user._id };
  const tasks = await Task.find(filter).populate("assignedTo", "fullName email").populate("assignedBy", "fullName").sort({ createdAt: -1 });
  res.json({ tasks });
}
export async function createTask(req, res) {
  const { title, description, department, village, assignedTo } = req.body;
  if (!title) return res.status(400).json({ message: "Task title is required" });
  if (assignedTo) {
    const staff = await User.findOne({ _id: assignedTo, role: "FIELD_STAFF", approvalStatus: "APPROVED", isActive: true });
    if (!staff) return res.status(400).json({ message: "Select an active, approved Field Staff account" });
  }
  const task = await Task.create({
    title, description, department: department || req.user.department,
    village: village || req.user.village, assignedBy: req.user._id, assignedTo,
    history: [{ status: "ASSIGNED", remarks: "Task created and assigned", changedBy: req.user._id }]
  });
  res.status(201).json({ task });
}
export async function updateTask(req, res) {
  const { status, remarks } = req.body;
  if (!["INSPECTION", "RESOLVED"].includes(status)) return res.status(400).json({ message: "Invalid workflow status" });
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  const isOfficer = req.user.role === "DEPARTMENT_OFFICER" && String(task.assignedBy) === String(req.user._id);
  const isStaff = req.user.role === "FIELD_STAFF" && String(task.assignedTo) === String(req.user._id);
  if (!isOfficer && !isStaff) return res.status(403).json({ message: "You cannot update this task" });
  if (status === "INSPECTION" && isStaff) task.inspectionRemarks = remarks || "";
  if (status === "RESOLVED" && !isOfficer) return res.status(403).json({ message: "Only the assigning officer can resolve a task" });
  if (status === "RESOLVED") task.resolutionRemarks = remarks || "";
  if (status === "INSPECTION" && task.status !== "ASSIGNED") return res.status(400).json({ message: "Task must be assigned before inspection" });
  if (status === "RESOLVED" && task.status !== "INSPECTION") return res.status(400).json({ message: "Task must be inspected before resolution" });
  task.status = status;
  task.history.push({ status, remarks: remarks || "", changedBy: req.user._id, changedAt: new Date() });
  await task.save();
  res.json({ task });
}
export async function listStaff(req, res) {
  const staff = await User.find({ role: "FIELD_STAFF", approvalStatus: "APPROVED", isActive: true }).select("fullName email department village");
  res.json({ staff });
}
