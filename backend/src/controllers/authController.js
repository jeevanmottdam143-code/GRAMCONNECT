
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const safeUser = (u) => ({
  id: u._id,
  fullName: u.fullName,
  email: u.email,
  mobileNumber: u.mobileNumber,
  role: u.role,
  department: u.department,
  village: u.village,
  panchayat: u.panchayat,
  wardNumber: u.wardNumber,
  district: u.district,
  approvalStatus: u.approvalStatus
});

const ALLOWED_ROLES = [
  "CITIZEN",
  "WARD_MEMBER",
  "PANCHAYAT_SECRETARY",
  "SARPANCH",
  "DEPARTMENT_OFFICER"
];

// REGISTER
export async function register(req, res) {
  try {
    const {
      fullName,
      email,
      mobileNumber,
      password,
      role,
      department,
      village,
mandal,
      panchayat,
      wardNumber,
      district
    } = req.body;

    if (!fullName || !email || !password || !role) {
      return res.status(400).json({
        message: "Name, email, password and role are required"
      });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(403).json({
        message: "This role is not allowed for public registration"
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    // Normalize all text fields
    const normalizedName = String(fullName).trim();
    const normalizedEmail = String(email).toLowerCase().trim();
    const normalizedMobile = String(mobileNumber || "").trim();
    const normalizedDepartment = String(department || "").trim();
    const normalizedVillage = String(village || "").trim();
const normalizedMandal = String(mandal || "").trim();
    const normalizedPanchayat = String(panchayat || "").trim();
    const normalizedWardNumber = String(wardNumber || "").trim();
    const normalizedDistrict = String(district || "").trim();

    if (
      role === "WARD_MEMBER" &&
      (!normalizedVillage ||
        !normalizedPanchayat ||
        !normalizedWardNumber)
    ) {
      return res.status(400).json({
        message: "Village, Panchayat and Ward Number are required"
      });
    }

    if (
      ["PANCHAYAT_SECRETARY", "SARPANCH"].includes(role) &&
      (!normalizedVillage || !normalizedPanchayat)
    ) {
      return res.status(400).json({
        message: "Village and Panchayat are required"
      });
    }

    if (role === "DEPARTMENT_OFFICER" && !normalizedDepartment) {
      return res.status(400).json({
        message: "Department is required"
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered"
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const isCitizen = role === "CITIZEN";

    const user = await User.create({
      fullName: normalizedName,
      email: normalizedEmail,
      mobileNumber: normalizedMobile,
      passwordHash,
      role,
      department: normalizedDepartment,
      village: normalizedVillage,
      mandal: normalizedMandal,
      panchayat: normalizedPanchayat,
      wardNumber: normalizedWardNumber,
      district: normalizedDistrict,
      approvalStatus: isCitizen ? "APPROVED" : "PENDING",
      isActive: true
    });

    return res.status(201).json({
      success: true,
      message: isCitizen
        ? "Citizen registration successful. You can now login."
        : "Official registration submitted. Wait for Super Admin approval.",
      user: safeUser(user)
    });

  } catch (error) {
    console.error("REGISTRATION ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email is already registered"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Registration validation failed",
        error: error.message
      });
    }

    return res.status(500).json({
      message: "Registration failed",
      error: error.message
    });
  }
}

// LOGIN
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({
      email: String(email).toLowerCase().trim()
    }).select("+passwordHash");

    if (
      !user ||
      !(await bcrypt.compare(String(password), user.passwordHash))
    ) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Account is disabled"
      });
    }

    if (
      user.role !== "SUPER_ADMIN" &&
      user.approvalStatus !== "APPROVED"
    ) {
      return res.status(403).json({
        message:
          user.approvalStatus === "REJECTED"
            ? `Account rejected. ${user.rejectionReason || ""}`
            : "Your account is awaiting Super Admin approval."
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Server authentication configuration is missing"
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
      }
    );

    return res.json({
      success: true,
      token,
      user: safeUser(user)
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Login failed"
    });
  }
}

// GET LOGGED-IN USER
export async function me(req, res) {
  if (!req.user) {
    return res.status(401).json({
      message: "Not authenticated"
    });
  }

  return res.json({
    success: true,
    user: safeUser(req.user)
  });
}
