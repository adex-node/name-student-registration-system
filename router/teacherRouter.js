
import express from "express";

import {
  createTeacher,
  getAllTeacher,
  getTeacher,
  updateTeacher,
  deletTeacher,
  reactivateTeacher,
  getMyTeacherProfile,
  resetTeacherPassword,
  getMyCourses,
  getMyStudents
} from "../controlls/teacherControll.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// ADMIN ROUTES
router.post("/", authMiddleware, adminMiddleware, createTeacher);
router.get("/", authMiddleware, adminMiddleware, getAllTeacher);

// TEACHER ROUTES
router.get("/me", authMiddleware, getMyTeacherProfile);
router.get("/my-courses", authMiddleware, getMyCourses);
router.get("/my-students", authMiddleware, getMyStudents);

// ADMIN ROUTES WITH ID
router.get("/:id", authMiddleware, adminMiddleware, getTeacher);
router.put("/:id", authMiddleware, adminMiddleware, updateTeacher);
router.delete("/:id", authMiddleware, adminMiddleware, deletTeacher);

router.patch(
  "/:id/reset-password",
  authMiddleware,
  adminMiddleware,
  resetTeacherPassword
);

router.patch(
  "/:id/reactivate",
  authMiddleware,
  adminMiddleware,
  reactivateTeacher
);

export default router;
