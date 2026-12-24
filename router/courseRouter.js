
import express from "express";

import {
  creatCourse,
  getCourse,
  updateCourse,
  deleteCourse
} from "../controlls/courseControlls.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();


router.get("/course", authMiddleware, getCourse);


router.post("/course", authMiddleware, adminMiddleware, creatCourse);


router.put("/course/:id", authMiddleware, adminMiddleware, updateCourse);


router.delete("/course/:id", authMiddleware, adminMiddleware, deleteCourse);

export default router;
