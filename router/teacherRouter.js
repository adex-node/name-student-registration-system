import express from "express";

const router =express.Router();

import {createTeacher,getAllTeacher,getTeacher, updateTeacher, deletTeacher,reactivateTeacher
    ,getMyTeacherProfile, resetTeacherPassword} from "../controlls/teacherControll.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
  

router.post("/", authMiddleware, adminMiddleware, createTeacher);

router.get("/",authMiddleware, adminMiddleware,getAllTeacher );
router.get("/me", (req, res, next) => {
    console.log("TEACHER /ME ROUTE MATCHED");
    next();
}, authMiddleware, getMyTeacherProfile);
router.get("/:id",authMiddleware, adminMiddleware,getTeacher );
router.put("/:id",authMiddleware, adminMiddleware,updateTeacher);
router.delete("/:id",authMiddleware, adminMiddleware,deletTeacher);
router.patch(
  "/:id/reset-password",
  authMiddleware,
  adminMiddleware,
  resetTeacherPassword
);
router.patch("/:id/reactivate", authMiddleware, adminMiddleware, reactivateTeacher);



export default router;

