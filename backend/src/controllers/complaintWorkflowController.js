
import Complaint from "../models/Complaint.js";
import User from "../models/User.js";
import mongoose from "mongoose";

// ==========================================
// CATEGORY -> DEPARTMENT MAPPING
// ==========================================

const CATEGORY_DEPARTMENT_MAP = {
  Road: "Panchayat Raj Department",
  Water: "Rural Water Supply Department",
  Electricity: "Electricity Department",
  Drainage: "Panchayat Raj Department",
  Sanitation: "Panchayat Raj Department",
  "Street Lights": "Panchayat Raj Department"
};

// ==========================================
// WORKFLOW PERMISSIONS
// ==========================================

const ALLOWED_FORWARD_ROLES = {
  WARD_MEMBER: ["PANCHAYAT_SECRETARY", "SARPANCH"],
  PANCHAYAT_SECRETARY: ["DEPARTMENT_OFFICER"],
  SARPANCH: ["DEPARTMENT_OFFICER"]
};

const CLOSED_STATUSES = ["RESOLVED", "REJECTED"];

const isClosed = (status) => CLOSED_STATUSES.includes(status);

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// ==========================================
// COMMON: GET ELIGIBLE RECEIVING OFFICERS
// ==========================================

const getEligibleTargets = async (complaint, currentUser) => {
  const nextRoles = ALLOWED_FORWARD_ROLES[currentUser.role];

  if (!nextRoles) return [];

  const query = {
    role: { $in: nextRoles },
    approvalStatus: "APPROVED",
    isActive: true
  };

  // Ward Member -> Secretary / Sarpanch
  if (currentUser.role === "WARD_MEMBER") {
    query.village = complaint.village;
    query.panchayat = complaint.panchayat;
  }

  // Secretary / Sarpanch -> Department Officer
  if (
    ["PANCHAYAT_SECRETARY", "SARPANCH"].includes(currentUser.role)
  ) {
    const requiredDepartment =
      CATEGORY_DEPARTMENT_MAP[complaint.category];

    // Other category: authority can choose a suitable department
    if (requiredDepartment) {
      query.department = requiredDepartment;
    }
  }

  return User.find(query)
    .select(
      "_id fullName email role department village panchayat wardNumber"
    )
    .sort({ fullName: 1 });
};

// ==========================================
// GET COMPLAINT INBOX
// ==========================================

export const getComplaintInbox = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      assignedTo: req.user._id
    })
      .populate("citizen", "fullName email mobileNumber")
      .populate("assignedTo", "fullName role department")
      .populate("history.changedBy", "fullName role")
      .populate("history.fromUser", "fullName role")
      .populate("history.toUser", "fullName role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    console.error("Complaint Inbox Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load complaint inbox"
    });
  }
};

// ==========================================
// GET FORWARD TARGETS
// ==========================================

export const getForwardTargets = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID"
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    if (String(complaint.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "This complaint is not assigned to you"
      });
    }

    if (isClosed(complaint.status)) {
      return res.status(400).json({
        success: false,
        message: "This complaint is already closed"
      });
    }

    const users = await getEligibleTargets(complaint, req.user);

    return res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error("Forward Targets Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load receiving officials"
    });
  }
};

// ==========================================
// FORWARD COMPLAINT
// ==========================================

export const forwardComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { targetUserId, remarks } = req.body;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID"
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    if (String(complaint.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "This complaint is not assigned to you"
      });
    }

    if (isClosed(complaint.status)) {
      return res.status(400).json({
        success: false,
        message: "Closed complaints cannot be forwarded"
      });
    }

    if (!targetUserId || !validId(targetUserId) || !remarks?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Select a receiving officer and enter forwarding remarks"
      });
    }

    if (!ALLOWED_FORWARD_ROLES[req.user.role]) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to forward complaints"
      });
    }

    // Re-check eligibility on the server
    const eligibleUsers = await getEligibleTargets(complaint, req.user);

    const targetUser = eligibleUsers.find(
      (user) => String(user._id) === String(targetUserId)
    );

    if (!targetUser) {
      return res.status(400).json({
        success: false,
        message: "Selected officer is not eligible or not approved"
      });
    }

    const previousUserId = req.user._id;
    const previousRole = req.user.role;
    const now = new Date();

    // Assign to next authority
    complaint.assignedTo = targetUser._id;
    complaint.assignedRole = targetUser.role;

    if (targetUser.role === "DEPARTMENT_OFFICER") {
      complaint.department = targetUser.department;
      complaint.status = "FORWARDED_TO_OFFICIAL";
    } else {
      complaint.status = "FORWARDED_TO_PANCHAYAT";
    }

    // Record forwarding history
    complaint.history.push({
      action: "FORWARDED",
      fromRole: previousRole,
      toRole: targetUser.role,
      fromUser: previousUserId,
      toUser: targetUser._id,
      remarks: remarks.trim(),
      changedBy: previousUserId,
      changedAt: now
    });

    await complaint.save();

    return res.status(200).json({
      success: true,
      message: "Complaint forwarded successfully",
      complaint
    });
  } catch (error) {
    console.error("Forward Complaint Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to forward complaint"
    });
  }
};

// ==========================================
// DEPARTMENT OFFICER: UPDATE PROGRESS
// ==========================================

export const updateComplaintProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const { remarks } = req.body;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID"
      });
    }

    if (req.user.role !== "DEPARTMENT_OFFICER") {
      return res.status(403).json({
        success: false,
        message: "Only Department Officers can update progress"
      });
    }

    if (!remarks?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Progress remarks are required"
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    if (String(complaint.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "This complaint is not assigned to you"
      });
    }

    if (
      ![
        "FORWARDED_TO_OFFICIAL",
        "DEPARTMENT_ASSIGNED",
        "IN_PROGRESS"
      ].includes(complaint.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "This complaint cannot be updated at its current stage"
      });
    }

    const now = new Date();

    complaint.status = "IN_PROGRESS";

    complaint.history.push({
      action: "PROGRESS_UPDATED",
      fromRole: req.user.role,
      toRole: req.user.role,
      fromUser: req.user._id,
      toUser: req.user._id,
      remarks: remarks.trim(),
      changedBy: req.user._id,
      changedAt: now
    });

    await complaint.save();

    return res.status(200).json({
      success: true,
      message: "Complaint progress updated successfully",
      complaint
    });
  } catch (error) {
    console.error("Progress Update Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update complaint progress"
    });
  }
};

// ==========================================
// DEPARTMENT OFFICER: RESOLVE COMPLAINT
// ==========================================

export const resolveComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { resolutionRemarks, resolutionEvidence } = req.body;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID"
      });
    }

    if (req.user.role !== "DEPARTMENT_OFFICER") {
      return res.status(403).json({
        success: false,
        message: "Only Department Officers can resolve complaints"
      });
    }

    if (!resolutionRemarks?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Resolution remarks are required"
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    if (String(complaint.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "This complaint is not assigned to you"
      });
    }

    if (complaint.status !== "IN_PROGRESS") {
      return res.status(400).json({
        success: false,
        message: "Start the complaint work before resolving it"
      });
    }

    const now = new Date();

    complaint.status = "RESOLVED";
    complaint.resolutionRemarks = resolutionRemarks.trim();
    complaint.resolutionEvidence = resolutionEvidence || "";
    complaint.resolvedAt = now;

    complaint.history.push({
      action: "COMPLAINT_RESOLVED",
      fromRole: req.user.role,
      toRole: "CITIZEN",
      fromUser: req.user._id,
      toUser: complaint.citizen,
      remarks: resolutionRemarks.trim(),
      evidence: resolutionEvidence || "",
      changedBy: req.user._id,
      changedAt: now
    });

    await complaint.save();

    return res.status(200).json({
      success: true,
      message: "Complaint resolved successfully",
      complaint
    });
  } catch (error) {
    console.error("Resolve Complaint Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to resolve complaint"
    });
  }
};
