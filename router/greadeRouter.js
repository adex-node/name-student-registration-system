
import express from "express";

import {
  addGreade,
  getGreade,
  releaseGrade
} from "../controlls/greadeControlls.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Admin adds a grade
router.post(
  "/greade",
  authMiddleware,
  adminMiddleware,
  addGreade
);

// Student views grades
router.get(
  "/my_grades",
  authMiddleware,
  getGreade
);

// Admin releases grades
router.patch(
  "/release/:id",
  authMiddleware,
  adminMiddleware,
  releaseGrade
);

export default router;
