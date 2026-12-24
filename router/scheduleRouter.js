
import express from "express";

import {
  createSchedule,
  getAllSchedules,
  updateSchedule,
  deleteSchedule,
  getMySchedules
} from "../controlls/scheduleController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Admin: Create schedule
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  createSchedule
);

// Admin: View all schedules
router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getAllSchedules
);

// Teacher / Student: View own schedules
router.get(
  "/my",
  authMiddleware,
  getMySchedules
);

// Admin: Update schedule
router.patch(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updateSchedule
);

// Admin: Delete schedule
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deleteSchedule
);

export default router;
