
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  mobileNumber: {
    type: String,
    trim: true,
    default: ""
  },

  passwordHash: {
    type: String,
    required: true,
    select: false
  },

  role: {
    type: String,
    enum: [
      "SUPER_ADMIN",
      "CITIZEN",
      "WARD_MEMBER",
      "PANCHAYAT_SECRETARY",
      "SARPANCH",
      "DEPARTMENT_OFFICER",
      
    ],
    required: true
  },

  department: {
    type: String,
    default: ""
  },

  village: {
    type: String,
    default: ""
  },
mandal: {
  type: String,
  default: ""
},

  panchayat: {
    type: String,
    default: ""
  },

  wardNumber: {
    type: String,
    default: ""
  },

  district: {
    type: String,
    default: ""
  },

  approvalStatus: {
    type: String,
    enum: ["PENDING", "APPROVED", "REJECTED"],
    default: "PENDING"
  },

  isActive: {
    type: Boolean,
    default: true
  },

  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },

  approvedAt: {
    type: Date,
    default: null
  },

  rejectionReason: {
    type: String,
    default: ""
  }

}, { timestamps: true });

export default mongoose.model("User", userSchema);
