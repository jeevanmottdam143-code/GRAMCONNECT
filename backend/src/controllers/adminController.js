
import User from "../models/User.js";
import Task from "../models/Task.js";
import Complaint from "../models/Complaint.js";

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


// Super Admin dashboard overview
export async function overview(req, res) {
  try {
    const [
      officials,
      pending,
      citizens,
      complaints,
      submitted,
      inProgress,
      resolved,
      tasks,
      assigned,
      inspection,
      resolvedTasks
    ] = await Promise.all([
      User.countDocuments({
        role: { $in: OFFICIAL_ROLES }
      }),

      User.countDocuments({
        role: { $in: OFFICIAL_ROLES },
        approvalStatus: "PENDING"
      }),

      User.countDocuments({
        role: "CITIZEN"
      }),

      Complaint.countDocuments(),

      Complaint.countDocuments({
        status: {
          $in: ["SUBMITTED", "PENDING_WARD_REVIEW"]
        }
      }),

      Complaint.countDocuments({
        status: "IN_PROGRESS"
      }),

      Complaint.countDocuments({
        status: "RESOLVED"
      }),

      // Legacy Task statistics retained for compatibility
      Task.countDocuments(),

      Task.countDocuments({
        status: "ASSIGNED"
      }),

      Task.countDocuments({
        status: "INSPECTION"
      }),

      Task.countDocuments({
        status: "RESOLVED"
      })
    ]);

    res.json({
      stats: {
        officials,
        pending,
        citizens,
        complaints,
        submitted,
        inProgress,
        resolved,

        // Old dashboard compatibility
        officers: officials,
        tasks,
        assigned,
        inspection,
        resolvedTasks
      }
    });

  } catch (error) {
    console.error("Admin Overview Error:", error);
    res.status(500).json({
      message: "Failed to fetch dashboard statistics"
    });
  }
}
