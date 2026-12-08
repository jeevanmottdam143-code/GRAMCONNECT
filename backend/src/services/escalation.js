import cron from "node-cron";
import Complaint from "../models/Complaint.js";
import User from "../models/User.js";
import { getSettings, deadlineForRole } from "../utils/settings.js";
import { notify } from "../utils/notify.js";

const CATEGORY_DEPARTMENT_MAP = {
  Road: "Panchayat Raj Department",
  Water: "Rural Water Supply Department",
  Electricity: "Electricity Department",
  Drainage: "Panchayat Raj Department",
  Sanitation: "Panchayat Raj Department",
  "Street Lights": "Panchayat Raj Department"
};

const activeUser = { approvalStatus: "APPROVED", isActive: true };

async function pickPanchayatAuthority(c) {
  return (
    (await User.findOne({ ...activeUser, role: "PANCHAYAT_SECRETARY", village: c.village, panchayat: c.panchayat })) ||
    (await User.findOne({ ...activeUser, role: "SARPANCH", village: c.village, panchayat: c.panchayat }))
  );
}

async function pickSarpanch(c) {
  return (
    (await User.findOne({ ...activeUser, role: "SARPANCH", village: c.village, panchayat: c.panchayat })) ||
    (await User.findOne({ ...activeUser, role: "PANCHAYAT_SECRETARY", village: c.village, panchayat: c.panchayat }))
  );
}

async function pickDepartmentOfficer(c) {
  const department = CATEGORY_DEPARTMENT_MAP[c.category];
  const query = { ...activeUser, role: "DEPARTMENT_OFFICER" };
  if (department) query.department = department;
  return User.findOne(query).sort({ createdAt: 1 });
}

// Escalate one overdue complaint to the next authority.
// Returns true when something changed.
export async function escalateComplaint(complaint) {
  const now = new Date();
  const fromRole = complaint.assignedRole;
  const fromUser = complaint.assignedTo;
  let target = null;

  if (fromRole === "WARD_MEMBER") target = await pickPanchayatAuthority(complaint);
  else if (fromRole === "PANCHAYAT_SECRETARY") target = await pickSarpanch(complaint);
  else if (fromRole === "SARPANCH") target = await pickDepartmentOfficer(complaint);
  else if (fromRole === "DEPARTMENT_OFFICER") target = await pickSarpanch(complaint);

  // Unassigned complaints (no ward member registered) go straight to Panchayat
  if (!fromUser && !target) target = await pickPanchayatAuthority(complaint);

  complaint.escalationLevel = (complaint.escalationLevel || 0) + 1;

  if (!target || String(target._id) === String(fromUser)) {
    // Nobody to escalate to: record the overdue event and extend the deadline
    complaint.history.push({
      action: "ESCALATION_FAILED",
      fromRole, toRole: fromRole, fromUser, toUser: fromUser,
      remarks: "Deadline passed but no eligible authority was found for escalation",
      changedAt: now
    });
    complaint.deadlineAt = await deadlineForRole(fromRole, now);
    await complaint.save();
    return true;
  }

  complaint.assignedTo = target._id;
  complaint.assignedRole = target.role;
  if (target.role === "DEPARTMENT_OFFICER") {
    complaint.department = target.department;
    complaint.status = "FORWARDED_TO_OFFICIAL";
  } else if (fromRole === "DEPARTMENT_OFFICER") {
    complaint.status = "PENDING_PANCHAYAT_REVIEW";
  } else {
    complaint.status = "FORWARDED_TO_PANCHAYAT";
  }
  complaint.deadlineAt = await deadlineForRole(target.role, now);

  complaint.history.push({
    action: "AUTO_ESCALATED",
    fromRole, toRole: target.role, fromUser, toUser: target._id,
    remarks: "Automatically escalated because the deadline was missed",
    changedAt: now
  });
  await complaint.save();

  await notify(target._id, {
    event: "ESCALATED_TO_YOU", type: "ESCALATION", complaintId: complaint.complaintId,
    message: `Complaint ${complaint.complaintId} was escalated to you because the deadline was missed.`
  });
  if (fromUser) {
    await notify(fromUser, {
      event: "DEADLINE_MISSED", type: "ESCALATION", complaintId: complaint.complaintId,
      message: `Complaint ${complaint.complaintId} was escalated because the deadline was missed.`
    });
  }
  if (complaint.citizen) {
    await notify(complaint.citizen, {
      event: "COMPLAINT_ESCALATED", type: "ESCALATION", complaintId: complaint.complaintId,
      message: `Your complaint ${complaint.complaintId} has been escalated to a higher authority.`
    });
  }
  return true;
}

export async function runEscalationCheck() {
  const settings = await getSettings();
  if (!settings.autoEscalation) return 0;

  const overdue = await Complaint.find({
    status: { $nin: ["RESOLVED", "REJECTED"] },
    deadlineAt: { $ne: null, $lt: new Date() }
  }).limit(200);

  let count = 0;
  for (const complaint of overdue) {
    try {
      if (await escalateComplaint(complaint)) count += 1;
    } catch (error) {
      console.error("Escalation error:", complaint.complaintId, error.message);
    }
  }
  return count;
}

export function startEscalationScheduler() {
  // Every 15 minutes
  cron.schedule("*/15 * * * *", async () => {
    try {
      const n = await runEscalationCheck();
      if (n) console.log(`Auto-escalated ${n} complaint(s)`);
    } catch (error) {
      console.error("Escalation scheduler error:", error.message);
    }
  });
}
