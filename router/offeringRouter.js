
import express from "express";
const router = express.Router();

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
  getAllOfferings,
  getMyAssignedOfferings,
  getOfferingById,
  updateOffering,
  deleteOffering,
  createOffering
} from "../controlls/offeringControl.js";


router.get("/", authMiddleware, getAllOfferings);
router.get("/my", authMiddleware, getMyAssignedOfferings);

router.get("/:id", authMiddleware, adminMiddleware, getOfferingById);


router.post("/", authMiddleware, adminMiddleware, createOffering);


router.put("/:id", authMiddleware, adminMiddleware, updateOffering);

router.delete("/:id", authMiddleware, adminMiddleware, deleteOffering);

export default router;
