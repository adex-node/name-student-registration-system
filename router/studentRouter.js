import express from "express";
  const router =express.Router();
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

  import {creat,getAllStudents,getStudentById, updatedStudent, deleteStudent} from "../controlls/studentContrl.js";
router.post(
  "/student",
  authMiddleware,
  adminMiddleware,
  creat
);
router.get("/student",authMiddleware,getAllStudents);
router.get("/student/:id", authMiddleware,adminMiddleware,getStudentById);

router.put("/student/:id",  authMiddleware, adminMiddleware,updatedStudent);
router.delete(
  "/student/:id",
  authMiddleware,
  adminMiddleware,
  deleteStudent
);
export default router;
