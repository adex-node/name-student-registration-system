import express from "express";
const router=express.Router();

import { registerCourse,getAllRegistration, getRegisterCourseById, updateRegistration ,deleteRegistration} 
from "../controlls/registrationController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";



router.post("/", authMiddleware,registerCourse);
router.get("/register",authMiddleware,getAllRegistration);
router.get("/register/:id",authMiddleware, getRegisterCourseById);
router.patch("/register/:id",authMiddleware,adminMiddleware, updateRegistration );
router.delete("/register/:id",authMiddleware,adminMiddleware,deleteRegistration);


export default router;