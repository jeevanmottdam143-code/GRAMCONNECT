
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();

async function resetSuperAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const email = process.env.SUPER_ADMIN_EMAIL.toLowerCase();
    const password = process.env.SUPER_ADMIN_PASSWORD;

    const admin = await User.findOne({
      role: "SUPER_ADMIN"
    });

    if (!admin) {
      throw new Error("Super Admin not found");
    }

    admin.email = email;
    admin.passwordHash = await bcrypt.hash(password, 12);

    await admin.save();

    console.log("Super Admin password reset successfully!");
  } catch (error) {
    console.error(error.message);
  } finally {
    await mongoose.disconnect();
  }
}

resetSuperAdmin();
