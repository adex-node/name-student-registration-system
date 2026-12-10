import express from "express";

const router =express.Router();

import {createTeacher,getAllTeacher,getTeacher, updateTeacher, deletTeacher} from "../controlls/teacherControll.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
  

router.post("/", authMiddleware, adminMiddleware, createTeacher);

router.get("/",authMiddleware, adminMiddleware,getAllTeacher );

router.get("/:id",authMiddleware, adminMiddleware,getTeacher );
router.put("/:id",authMiddleware, adminMiddleware,updateTeacher);
router.delete("/:id",authMiddleware, adminMiddleware,deletTeacher);


export default router;

