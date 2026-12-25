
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

import { addTeacherGrade } from "../controlls/greadeControlls.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();


router.post("/add-grade", authMiddleware, addTeacherGrade);


router.post("/", authMiddleware, adminMiddleware, createTeacher);
router.get("/", authMiddleware, adminMiddleware, getAllTeacher);


router.get("/me", authMiddleware, getMyTeacherProfile);
router.get("/my-courses", authMiddleware, getMyCourses);
router.get("/my-students", authMiddleware, getMyStudents);

router.get("/:id", authMiddleware, adminMiddleware, getTeacher);
router.put("/:id", authMiddleware, adminMiddleware, updateTeacher);
router.delete("/:id", authMiddleware, adminMiddleware, deletTeacher);

router.patch("/:id/reset-password", authMiddleware, adminMiddleware, resetTeacherPassword);
router.patch("/:id/reactivate", authMiddleware, adminMiddleware, reactivateTeacher);

export default router;
