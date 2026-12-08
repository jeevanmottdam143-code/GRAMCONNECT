import { Router } from "express";
import { protect, allowRoles } from "../middleware/auth.js";
import {
  listOfficers, pendingOfficers, approveOfficer, overview,
  listCitizens, setUserActive, analytics, readSettings, updateSettings
} from "../controllers/adminController.js";

const router = Router();

// Only Super Admin can access these routes
router.use(protect, allowRoles("SUPER_ADMIN"));

// Official account management
router.get("/officers", listOfficers);
router.get("/pending", pendingOfficers);
router.patch("/officers/:id/approval", approveOfficer);
router.patch("/users/:id/active", setUserActive);

// Citizens
router.get("/citizens", listCitizens);

// Dashboard statistics and analytics
router.get("/overview", overview);
router.get("/analytics", analytics);

// Escalation deadline configuration
router.get("/settings", readSettings);
router.put("/settings", updateSettings);

export default router;
