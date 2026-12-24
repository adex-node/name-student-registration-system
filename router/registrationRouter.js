import express from "express";
const router=express.Router();

import { registerCourse,getAllRegistration, getRegisterCourseById, updateRegistration ,deleteRegistration,
   getMyCourseStudents,getMyRegistrations
} 
from "../controlls/registrationController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";



router.post("/", authMiddleware,registerCourse);
router.get("/my", authMiddleware, getMyRegistrations);
router.get(
  "/register",
  authMiddleware,
  adminMiddleware,
  getAllRegistration
);
router.get(
  "/teacher/my-students",
  authMiddleware,
  getMyCourseStudents
);
router.get(
  "/register/:id",
  authMiddleware,
  adminMiddleware,
  getRegisterCourseById
);
router.patch("/register/:id",authMiddleware,adminMiddleware, updateRegistration );
router.delete("/register/:id",authMiddleware,adminMiddleware,deleteRegistration);


export default router;