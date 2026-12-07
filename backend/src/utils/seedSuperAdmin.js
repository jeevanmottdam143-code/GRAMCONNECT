import bcrypt from "bcryptjs";
import User from "../models/User.js";

export async function seedSuperAdmin() {
  const email = process.env.SUPER_ADMIN_EMAIL?.toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (!email || !password || password.length < 12)
    throw new Error("Set SUPER_ADMIN_EMAIL and a SUPER_ADMIN_PASSWORD of at least 12 characters in .env");
  const existing = await User.findOne({ role: "SUPER_ADMIN" });
  if (existing) return;
  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({
    fullName: process.env.SUPER_ADMIN_NAME || "System Administrator",
    email, passwordHash, role: "SUPER_ADMIN",
    approvalStatus: "APPROVED", isActive: true
  });
  console.log(`Initial Super Admin created: ${email}`);
}
