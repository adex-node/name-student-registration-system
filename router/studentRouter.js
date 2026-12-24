
import express from "express";

import {
  creat,
  getAllStudents,
  getStudentById,
  updatedStudent,
  deleteStudent,
  getMyProfile,
  reactivateStudent
} from "../controlls/studentContrl.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, adminMiddleware, creat);
router.get("/", authMiddleware, adminMiddleware, getAllStudents);
router.get("/me", authMiddleware, getMyProfile);
router.get("/:id", authMiddleware, adminMiddleware, getStudentById);
router.put("/:id", authMiddleware, adminMiddleware, updatedStudent);


router.delete("/:id", authMiddleware, adminMiddleware, deleteStudent);


router.patch(
  "/:id/reactivate",
  authMiddleware,
  adminMiddleware,
  reactivateStudent
);

export default router;
