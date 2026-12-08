
import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true
    },

    publicId: {
      type: String,
      required: true
    },

    resourceType: {
      type: String,
      enum: ["image", "video"],
      required: true
    },

    originalName: {
      type: String,
      default: ""
    },

    mimeType: {
      type: String,
      default: ""
    },

    size: {
      type: Number,
      default: 0
    }
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true
    },

    // Citizen details
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      required: true
    },

    // Complaint location and jurisdiction
    village: {
      type: String,
      required: true,
      trim: true
    },

    panchayat: {
      type: String,
      required: true,
      trim: true
    },

    wardNumber: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: String,
      required: true
    },

    // Complaint information
    category: {
      type: String,
      required: true
    },

    description: {
      type: String,
      required: true
    },

    // Complaint photos and videos
    attachments: {
      type: [attachmentSchema],
      default: []
    },

    // Current workflow status
    status: {
      type: String,
      enum: [
        "SUBMITTED",
        "PENDING_WARD_REVIEW",
        "FORWARDED_TO_PANCHAYAT",
        "PENDING_PANCHAYAT_REVIEW",
        "FORWARDED_TO_OFFICIAL",
        "DEPARTMENT_ASSIGNED",
        "IN_PROGRESS",
        "PENDING_VERIFICATION",
        "RESOLVED",
        "REJECTED"
      ],
      default: "SUBMITTED"
    },

    // Current complaint assignment
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    assignedRole: {
      type: String,
      default: "WARD_MEMBER"
    },

    department: {
      type: String,
      default: ""
    },

    // Deadline and escalation
    deadlineAt: {
      type: Date,
      default: null
    },

    escalationLevel: {
      type: Number,
      default: 0
    },

    // Complaint action history
    history: [
      {
        action: {
          type: String,
          default: ""
        },

        fromRole: {
          type: String,
          default: ""
        },

        toRole: {
          type: String,
          default: ""
        },

        fromUser: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null
        },

        toUser: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null
        },

        remarks: {
          type: String,
          default: ""
        },

        evidence: {
          type: String,
          default: ""
        },

        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null
        },

        changedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    // Resolution information
    resolutionRemarks: {
      type: String,
      default: ""
    },

    resolutionEvidence: {
      type: String,
      default: ""
    },

    resolvedAt: {
      type: Date,
      default: null
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    verifiedAt: {
      type: Date,
      default: null
    },

    // Citizen feedback after resolution
    feedback: {
      rating: { type: Number, min: 1, max: 5, default: null },
      comment: { type: String, default: "", maxlength: 1000 },
      submittedAt: { type: Date, default: null }
    }
  },
  { timestamps: true }
);

export default mongoose.model("Complaint", complaintSchema);
