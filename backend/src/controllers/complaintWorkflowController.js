
import Complaint from "../models/Complaint.js";
import User from "../models/User.js";
import mongoose from "mongoose";
import { deadlineForRole } from "../utils/settings.js";
import { notify } from "../utils/notify.js";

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

    complaint.deadlineAt = await deadlineForRole(targetUser.role, now);

    await complaint.save();

    await notify(targetUser._id, {
      event: "COMPLAINT_FORWARDED_TO_YOU",
      type: "COMPLAINT",
      complaintId: complaint.complaintId,
      message: `Complaint ${complaint.complaintId} was forwarded to you.`
    });
    await notify(complaint.citizen, {
      event: "COMPLAINT_FORWARDED",
      type: "COMPLAINT",
      complaintId: complaint.complaintId,
      message: `Your complaint ${complaint.complaintId} was forwarded to the next authority.`
    });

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

    await notify(complaint.citizen, {
      event: "WORK_STARTED",
      type: "COMPLAINT",
      complaintId: complaint.complaintId,
      message: `Work is in progress on your complaint ${complaint.complaintId}.`
    });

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
    complaint.deadlineAt = null;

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

    await notify(complaint.citizen, {
      event: "COMPLAINT_RESOLVED",
      type: "COMPLAINT",
      complaintId: complaint.complaintId,
      message: `Your complaint ${complaint.complaintId} was resolved. Please share your feedback.`
    });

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


// ==========================================
// WARD MEMBER / PANCHAYAT: REJECT COMPLAINT
// ==========================================

export const rejectComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { remarks } = req.body;

    if (!validId(id)) {
      return res.status(400).json({ success: false, message: "Invalid complaint ID" });
    }

    if (!remarks?.trim()) {
      return res.status(400).json({ success: false, message: "Rejection reason is required" });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    if (String(complaint.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "This complaint is not assigned to you" });
    }

    if (isClosed(complaint.status)) {
      return res.status(400).json({ success: false, message: "This complaint is already closed" });
    }

    complaint.status = "REJECTED";
    complaint.deadlineAt = null;
    complaint.history.push({
      action: "COMPLAINT_REJECTED",
      fromRole: req.user.role,
      toRole: "CITIZEN",
      fromUser: req.user._id,
      toUser: complaint.citizen,
      remarks: remarks.trim(),
      changedBy: req.user._id,
      changedAt: new Date()
    });

    await complaint.save();

    await notify(complaint.citizen, {
      event: "COMPLAINT_REJECTED",
      type: "COMPLAINT",
      complaintId: complaint.complaintId,
      message: `Your complaint ${complaint.complaintId} was rejected: ${remarks.trim()}`
    });

    return res.status(200).json({ success: true, message: "Complaint rejected", complaint });
  } catch (error) {
    console.error("Reject Complaint Error:", error);
    return res.status(500).json({ success: false, message: "Failed to reject complaint" });
  }
};

// ==========================================
// CITIZEN: FEEDBACK AFTER RESOLUTION
// ==========================================

export const submitFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || "").trim().slice(0, 1000);

    if (!validId(id)) {
      return res.status(400).json({ success: false, message: "Invalid complaint ID" });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint || String(complaint.citizen) !== String(req.user._id)) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    if (complaint.status !== "RESOLVED") {
      return res.status(400).json({ success: false, message: "Feedback is possible only after resolution" });
    }

    if (complaint.feedback?.rating) {
      return res.status(400).json({ success: false, message: "Feedback was already submitted" });
    }

    complaint.feedback = { rating, comment, submittedAt: new Date() };
    complaint.history.push({
      action: "FEEDBACK_SUBMITTED",
      fromRole: "CITIZEN",
      toRole: "",
      fromUser: req.user._id,
      remarks: `Rating ${rating}/5${comment ? " - " + comment : ""}`,
      changedBy: req.user._id,
      changedAt: new Date()
    });
    await complaint.save();

    return res.status(200).json({ success: true, message: "Thank you for your feedback", complaint });
  } catch (error) {
    console.error("Feedback Error:", error);
    return res.status(500).json({ success: false, message: "Failed to save feedback" });
  }
};

// ==========================================
// PUBLIC: TRACK COMPLAINT BY ID (limited fields)
// ==========================================

export const trackComplaint = async (req, res) => {
  try {
    const complaintId = String(req.params.complaintId || "").trim().toUpperCase();

    if (!/^GC\d{4,12}$/.test(complaintId)) {
      return res.status(400).json({ success: false, message: "Invalid complaint ID format" });
    }

    const complaint = await Complaint.findOne({ complaintId });

    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    // No personal data is exposed publicly
    return res.status(200).json({
      success: true,
      complaint: {
        complaintId: complaint.complaintId,
        category: complaint.category,
        status: complaint.status,
        assignedRole: complaint.assignedRole,
        department: complaint.department,
        createdAt: complaint.createdAt,
        deadlineAt: complaint.deadlineAt,
        resolvedAt: complaint.resolvedAt,
        history: complaint.history.map((h) => ({
          action: h.action,
          fromRole: h.fromRole,
          toRole: h.toRole,
          changedAt: h.changedAt
        }))
      }
    });
  } catch (error) {
    console.error("Track Complaint Error:", error);
    return res.status(500).json({ success: false, message: "Failed to track complaint" });
  }
};


// ==========================================
// OFFICIALS: COMPLAINTS I HAVE ACTED ON (history)
// ==========================================

export const getHandledComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      $or: [
        { "history.fromUser": req.user._id },
        { "history.changedBy": req.user._id }
      ]
    })
      .populate("citizen", "fullName email mobileNumber")
      .populate("assignedTo", "fullName role department")
      .populate("history.changedBy", "fullName role")
      .populate("history.fromUser", "fullName role")
      .populate("history.toUser", "fullName role")
      .sort({ updatedAt: -1 })
      .limit(300);

    return res.status(200).json({ success: true, count: complaints.length, complaints });
  } catch (error) {
    console.error("Handled Complaints Error:", error);
    return res.status(500).json({ success: false, message: "Failed to load complaint history" });
  }
};
