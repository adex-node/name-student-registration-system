
import express from "express";

import {
  addGreade,
  getGreade,
  releaseGrade,
  addTeacherGrade
} from "../controlls/greadeControlls.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();


router.post(
  "/greade",
  authMiddleware,
  adminMiddleware,
  addGreade
);

router.post(
  "/teacher/add-grade",
  authMiddleware,
  addTeacherGrade
);
router.get(
  "/my_grades",
  authMiddleware,
  getGreade
);


router.patch(
  "/release/:id",
  authMiddleware,
  adminMiddleware,
  releaseGrade
);


export default router;
