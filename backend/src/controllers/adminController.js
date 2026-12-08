
import User from "../models/User.js";
import Complaint from "../models/Complaint.js";
import Setting from "../models/Setting.js";
import { getSettings } from "../utils/settings.js";
import { notify } from "../utils/notify.js";

const OFFICIAL_ROLES = [
  "WARD_MEMBER",
  "PANCHAYAT_SECRETARY",
  "SARPANCH",
  "DEPARTMENT_OFFICER"
];

// List all official accounts
export async function listOfficers(req, res) {
  try {
    const users = await User.find({
      role: { $in: OFFICIAL_ROLES }
    })
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    res.json({ users });

  } catch (error) {
    console.error("List Officials Error:", error);
    res.status(500).json({
      message: "Failed to fetch official accounts"
    });
  }
}


// List pending official registration requests
export async function pendingOfficers(req, res) {
  try {
    const users = await User.find({
      role: { $in: OFFICIAL_ROLES },
      approvalStatus: "PENDING"
    })
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    res.json({ users });

  } catch (error) {
    console.error("Pending Officials Error:", error);
    res.status(500).json({
      message: "Failed to fetch pending requests"
    });
  }
}


// Approve or reject an official account
export async function approveOfficer(req, res) {
  try {
    const { decision, rejectionReason = "" } = req.body;

    if (!["APPROVED", "REJECTED"].includes(decision)) {
      return res.status(400).json({
        message: "Invalid decision"
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: { $in: OFFICIAL_ROLES },
        approvalStatus: "PENDING"
      },
      {
        approvalStatus: decision,
        approvedBy: req.user._id,
        approvedAt: new Date(),
        rejectionReason:
          decision === "REJECTED" ? rejectionReason : ""
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-passwordHash");

    if (!user) {
      return res.status(404).json({
        message: "Pending official request not found"
      });
    }

    await notify(user._id, {
      event: decision === "APPROVED" ? "ACCOUNT_APPROVED" : "ACCOUNT_REJECTED",
      type: "ACCOUNT",
      message: `Your account was ${decision.toLowerCase()} by the Super Admin.`
    });

    res.json({
      message: `${user.role} ${decision.toLowerCase()} successfully`,
      user
    });

  } catch (error) {
    console.error("Official Approval Error:", error);
    res.status(500).json({
      message: "Failed to update official approval"
    });
  }
}


// Super Admin dashboard overview (all numbers come from the database)
export async function overview(req, res) {
  try {
    const now = new Date();
    const open = { $nin: ["RESOLVED", "REJECTED"] };

    const [
      officials, pending, citizens, complaints, submitted, inProgress,
      resolved, rejected, overdue, escalated
    ] = await Promise.all([
      User.countDocuments({ role: { $in: OFFICIAL_ROLES } }),
      User.countDocuments({ role: { $in: OFFICIAL_ROLES }, approvalStatus: "PENDING" }),
      User.countDocuments({ role: "CITIZEN" }),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: { $in: ["SUBMITTED", "PENDING_WARD_REVIEW"] } }),
      Complaint.countDocuments({ status: "IN_PROGRESS" }),
      Complaint.countDocuments({ status: "RESOLVED" }),
      Complaint.countDocuments({ status: "REJECTED" }),
      Complaint.countDocuments({ status: open, deadlineAt: { $ne: null, $lt: now } }),
      Complaint.countDocuments({ escalationLevel: { $gt: 0 } })
    ]);

    res.json({
      stats: {
        officials, officers: officials, pending, citizens, complaints,
        submitted, inProgress, resolved, rejected, overdue, escalated,
        open: complaints - resolved - rejected
      }
    });
  } catch (error) {
    console.error("Admin Overview Error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard statistics" });
  }
}

// Citizens list
export async function listCitizens(req, res) {
  try {
    const users = await User.find({ role: "CITIZEN" })
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .limit(500);
    res.json({ users });
  } catch (error) {
    console.error("List Citizens Error:", error);
    res.status(500).json({ message: "Failed to fetch citizens" });
  }
}

// Activate / deactivate an account (never the Super Admin)
export async function setUserActive(req, res) {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be true or false" });
    }
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: { $ne: "SUPER_ADMIN" } },
      { isActive },
      { new: true }
    ).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: isActive ? "Account activated" : "Account deactivated", user });
  } catch (error) {
    console.error("Set Active Error:", error);
    res.status(500).json({ message: "Failed to update account" });
  }
}

// Analytics for charts
export async function analytics(req, res) {
  try {
    const since = new Date();
    since.setMonth(since.getMonth() - 5);
    since.setDate(1);
    since.setHours(0, 0, 0, 0);

    const now = new Date();

    const [monthly, resolvedMonthly, categories, departments, statuses, ratings] = await Promise.all([
      Complaint.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } }, received: { $sum: 1 } } }
      ]),
      Complaint.aggregate([
        { $match: { resolvedAt: { $gte: since } } },
        { $group: { _id: { y: { $year: "$resolvedAt" }, m: { $month: "$resolvedAt" } }, resolved: { $sum: 1 } } }
      ]),
      Complaint.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Complaint.aggregate([
        { $match: { department: { $ne: "" } } },
        {
          $group: {
            _id: "$department",
            total: { $sum: 1 },
            resolved: { $sum: { $cond: [{ $eq: ["$status", "RESOLVED"] }, 1, 0] } },
            overdue: {
              $sum: {
                $cond: [
                  { $and: [
                    { $not: [{ $in: ["$status", ["RESOLVED", "REJECTED"]] }] },
                    { $ne: ["$deadlineAt", null] },
                    { $lt: ["$deadlineAt", now] }
                  ] }, 1, 0
                ]
              }
            }
          }
        },
        { $sort: { total: -1 } }
      ]),
      Complaint.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Complaint.aggregate([
        { $match: { "feedback.rating": { $ne: null } } },
        { $group: { _id: null, avg: { $avg: "$feedback.rating" }, count: { $sum: 1 } } }
      ])
    ]);

    // Build the last 6 months, filling gaps with zero
    const months = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      months.push({
        year: y,
        month: m,
        received: monthly.find((x) => x._id.y === y && x._id.m === m)?.received || 0,
        resolved: resolvedMonthly.find((x) => x._id.y === y && x._id.m === m)?.resolved || 0
      });
    }

    res.json({
      months,
      categories: categories.map((c) => ({ category: c._id, count: c.count })),
      departments: departments.map((d) => ({
        department: d._id, total: d.total, resolved: d.resolved, overdue: d.overdue
      })),
      statuses: statuses.map((s) => ({ status: s._id, count: s.count })),
      feedback: ratings[0] ? { average: ratings[0].avg, count: ratings[0].count } : { average: null, count: 0 }
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({ message: "Failed to fetch analytics" });
  }
}

// Escalation deadline settings
export async function readSettings(req, res) {
  try {
    res.json({ settings: await getSettings() });
  } catch (error) {
    res.status(500).json({ message: "Failed to load settings" });
  }
}

export async function updateSettings(req, res) {
  try {
    const fields = {
      wardDeadlineHours: [1, 720],
      panchayatDeadlineHours: [1, 720],
      departmentDeadlineHours: [1, 2160]
    };
    const update = {};

    for (const [key, [min, max]] of Object.entries(fields)) {
      if (req.body[key] === undefined) continue;
      const value = Number(req.body[key]);
      if (!Number.isFinite(value) || value < min || value > max) {
        return res.status(400).json({ message: `${key} must be between ${min} and ${max} hours` });
      }
      update[key] = Math.round(value);
    }

    if (req.body.autoEscalation !== undefined) {
      update.autoEscalation = Boolean(req.body.autoEscalation);
    }

    update.updatedBy = req.user._id;

    const settings = await Setting.findOneAndUpdate(
      { key: "system" },
      { $set: update },
      { new: true, upsert: true }
    );

    res.json({ message: "Settings saved. New deadlines apply to complaints from now on.", settings });
  } catch (error) {
    console.error("Update Settings Error:", error);
    res.status(500).json({ message: "Failed to save settings" });
  }
}

// Public landing-page statistics (counts only)
export async function publicStats(req, res) {
  try {
    const [citizens, complaints, resolved, panchayats] = await Promise.all([
      User.countDocuments({ role: "CITIZEN" }),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: "RESOLVED" }),
      User.distinct("panchayat", { role: { $in: OFFICIAL_ROLES }, approvalStatus: "APPROVED", panchayat: { $ne: "" } })
    ]);
    res.json({ citizens, complaints, resolved, panchayats: panchayats.length });
  } catch (error) {
    res.status(500).json({ message: "Failed to load statistics" });
  }
}
