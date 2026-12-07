
import { Router } from "express";

import {
  protect,
  allowRoles
} from "../middleware/auth.js";

import {
  listOfficers,
  pendingOfficers,
  approveOfficer,
  overview
} from "../controllers/adminController.js";

const router = Router();

// Only Super Admin can access these routes
router.use(
  protect,
  allowRoles("SUPER_ADMIN")
);

// Official account management
router.get("/officers", listOfficers);
router.get("/pending", pendingOfficers);

router.patch(
  "/officers/:id/approval",
  approveOfficer
);

// Dashboard statistics
router.get("/overview", overview);

export default router;
