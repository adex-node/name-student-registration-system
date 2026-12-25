import express from "express";
import {
  createNotification,
  getMyNotification,
  markNotificationAsRead,
  deleteNotification
} from "../controlls/controlNotification.js";

import adminMiddleware from "../middleware/adminMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, adminMiddleware, createNotification);
router.get("/my", authMiddleware, getMyNotification);
router.patch("/:id/read", authMiddleware, markNotificationAsRead);
router.delete("/:id", authMiddleware, deleteNotification);

export default router;