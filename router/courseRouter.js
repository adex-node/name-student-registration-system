import express from "express";
const  router=express.Router();
import {creatCourse, getCourse, updateCourse,deleteCourse} from "../controlls/courseControlls.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

router.get("/course",authMiddleware,getCourse);
router.post("/course",authMiddleware,adminMiddleware,creatCourse);
router.put("/course",authMiddleware,adminMiddleware,updateCourse);
router.delete("/course",authMiddleware,adminMiddleware,deleteCourse);

export default router;