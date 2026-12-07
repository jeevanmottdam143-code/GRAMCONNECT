
import { Router } from "express";

import {
  login,
  register,
  me
} from "../controllers/authController.js";

import {
  protect
} from "../middleware/auth.js";

const router = Router();

// Public registration
router.post("/register", register);

// Public login
router.post("/login", login);

// Logged-in user details
router.get("/me", protect, me);

export default router;
