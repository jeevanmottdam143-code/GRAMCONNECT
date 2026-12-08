
import express from "express";

import {
  createComplaint,
  getComplaints,
  getMyComplaints
} from "../controllers/complaintController.js";

import {
  getComplaintInbox,
  getForwardTargets,
  forwardComplaint,
  updateComplaintProgress,
  resolveComplaint,
  rejectComplaint,
  submitFeedback,
  trackComplaint,
  getHandledComplaints
} from "../controllers/complaintWorkflowController.js";

import {
  protect,
  allowRoles
} from "../middleware/auth.js";

import {
  upload,
  uploadToCloudinary
} from "../middleware/upload.js";

const router = express.Router();

// Public complaint tracking (limited, non-personal fields)
router.get("/track/:complaintId", trackComplaint);

// All other complaint routes require authentication
router.use(protect);

// ======================================
// CITIZEN ROUTES
// ======================================

// Submit complaint with optional photos/videos
router.post(
  "/",
  allowRoles("CITIZEN"),
  upload.array("attachments", 5),
  uploadToCloudinary,
  createComplaint
);

// View citizen's own complaints
router.get(
  "/mine",
  allowRoles("CITIZEN"),
  getMyComplaints
);

// Citizen feedback after resolution
router.patch(
  "/:id/feedback",
  allowRoles("CITIZEN"),
  submitFeedback
);

// ======================================
// OFFICIAL DASHBOARD
// ======================================

router.get(
  "/inbox",
  allowRoles(
    "WARD_MEMBER",
    "PANCHAYAT_SECRETARY",
    "SARPANCH",
    "DEPARTMENT_OFFICER"
  ),
  getComplaintInbox
);

router.get(
  "/history",
  allowRoles(
    "WARD_MEMBER",
    "PANCHAYAT_SECRETARY",
    "SARPANCH",
    "DEPARTMENT_OFFICER"
  ),
  getHandledComplaints
);

router.get(
  "/:id/forward-targets",
  allowRoles(
    "WARD_MEMBER",
    "PANCHAYAT_SECRETARY",
    "SARPANCH"
  ),
  getForwardTargets
);

router.patch(
  "/:id/forward",
  allowRoles(
    "WARD_MEMBER",
    "PANCHAYAT_SECRETARY",
    "SARPANCH"
  ),
  forwardComplaint
);

router.patch(
  "/:id/reject",
  allowRoles(
    "WARD_MEMBER",
    "PANCHAYAT_SECRETARY",
    "SARPANCH"
  ),
  rejectComplaint
);

router.patch(
  "/:id/progress",
  allowRoles("DEPARTMENT_OFFICER"),
  updateComplaintProgress
);

router.patch(
  "/:id/resolve",
  allowRoles("DEPARTMENT_OFFICER"),
  resolveComplaint
);

// ======================================
// SUPER ADMIN
// ======================================

router.get(
  "/",
  allowRoles("SUPER_ADMIN"),
  getComplaints
);

export default router;
