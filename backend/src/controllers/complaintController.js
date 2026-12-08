
import Complaint from "../models/Complaint.js";
import User from "../models/User.js";
import cloudinary from "../config/cloudinary.js";
import { deadlineForRole } from "../utils/settings.js";
import { notify } from "../utils/notify.js";
import { getSettings } from "../utils/settings.js";

// Remove uploaded Cloudinary files if complaint creation fails
const cleanupAttachments = async (attachments = []) => {
  await Promise.allSettled(
    attachments.map((file) =>
      cloudinary.uploader.destroy(file.publicId, {
        resource_type: file.resourceType
      })
    )
  );
};

// Submit a new complaint
export const createComplaint = async (req, res) => {
  try {
    const {
      phone,
      category,
      village,
      panchayat,
      wardNumber,
      location,
      description
    } = req.body;

    // Only Citizens can submit complaints
    if (!req.user || req.user.role !== "CITIZEN") {
      await cleanupAttachments(req.uploadedAttachments);

      return res.status(403).json({
        success: false,
        message: "Only citizens can submit complaints"
      });
    }

    if (!phone && !req.user.mobileNumber) {
      await cleanupAttachments(req.uploadedAttachments);

      return res.status(400).json({
        success: false,
        message: "Mobile number is required"
      });
    }

    if (
      !category ||
      !village ||
      !panchayat ||
      !wardNumber ||
      !location ||
      !description
    ) {
      await cleanupAttachments(req.uploadedAttachments);

      return res.status(400).json({
        success: false,
        message: "Please fill all required complaint details"
      });
    }

    // Find the correct approved Ward Member
    const wardMember = await User.findOne({
      role: "WARD_MEMBER",
      village: village.trim(),
      panchayat: panchayat.trim(),
      wardNumber: wardNumber.trim(),
      approvalStatus: "APPROVED",
      isActive: true
    });

    // Save complaint and uploaded attachment metadata
    const complaint = await Complaint.create({
      complaintId:
        "GC" + Date.now().toString().slice(-8),

      citizen: req.user._id,

      name: req.user.fullName,
      phone: phone || req.user.mobileNumber,

      village: village.trim(),
      panchayat: panchayat.trim(),
      wardNumber: wardNumber.trim(),

      category,
      location,
      description,

      attachments: req.uploadedAttachments || [],

      status: wardMember
        ? "PENDING_WARD_REVIEW"
        : "SUBMITTED",

      assignedTo: wardMember?._id || null,
      assignedRole: "WARD_MEMBER",
      deadlineAt: await deadlineForRole("WARD_MEMBER"),

      history: [
        {
          action: "COMPLAINT_SUBMITTED",
          fromRole: "CITIZEN",
          toRole: "WARD_MEMBER",
          fromUser: req.user._id,
          toUser: wardMember?._id || null,
          remarks: wardMember
            ? "Complaint submitted and assigned to Ward Member"
            : "Complaint submitted. Awaiting Ward Member assignment",
          changedBy: req.user._id,
          changedAt: new Date()
        }
      ]
    });

    if (wardMember) {
      await notify(wardMember._id, {
        event: "NEW_COMPLAINT",
        type: "COMPLAINT",
        complaintId: complaint.complaintId,
        message: `New complaint ${complaint.complaintId} (${category}) needs your verification.`
      });
    }

    await notify(req.user._id, {
      event: "COMPLAINT_RECEIVED",
      type: "COMPLAINT",
      complaintId: complaint.complaintId,
      message: `Your complaint ${complaint.complaintId} was submitted successfully.`
    });

    return res.status(201).json({
      success: true,
      message: wardMember
        ? "Complaint submitted and forwarded to Ward Member"
        : "Complaint submitted successfully. Ward Member assignment is pending",
      complaint
    });

  } catch (error) {
    console.error("Complaint Error:", error);

    // Clean up files if database save fails
    await cleanupAttachments(req.uploadedAttachments);

    return res.status(500).json({
      success: false,
      message: "Failed to submit complaint"
    });
  }
};


// Get all complaints (for authorized administration)
export const getComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("citizen", "fullName email mobileNumber")
      .populate("assignedTo", "fullName role department")
      .populate("history.fromUser", "fullName role")
      .populate("history.toUser", "fullName role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error("Fetch Complaints Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaints"
    });
  }
};


// Get complaints belonging to logged-in Citizen
export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      citizen: req.user._id
    })
      .populate("assignedTo", "fullName role department")
      .populate("history.fromUser", "fullName role")
      .populate("history.toUser", "fullName role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error("My Complaints Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your complaints"
    });
  }
};
