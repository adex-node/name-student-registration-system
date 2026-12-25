
import express from "express";

import {
  addGreade,
  getGreade,
  getAllGrades,
  releaseGrade,
  addTeacherGrade
} from "../controlls/greadeControlls.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Admin adds grade
router.post(
  "/greade",
  authMiddleware,
  adminMiddleware,
  addGreade
);

// Student views released grades
router.get(
  "/my_grades",
  authMiddleware,
  getGreade
);

// Admin views all grades
router.get(
  "/all",
  authMiddleware,
  adminMiddleware,
  getAllGrades
);

// Admin releases grade
router.patch(
  "/release/:id",
  authMiddleware,
  adminMiddleware,
  releaseGrade
);

// Teacher adds grade
router.post(
  "/teacher/add",
  authMiddleware,
  addTeacherGrade
);

export default router;
