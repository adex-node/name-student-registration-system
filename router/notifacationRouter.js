import express from "express";

const router =express.Router();

import {createNotification, getMyNotification , markNotificationAsRead ,deleteNotification} from "../controlls/controlNotification.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";

router.post("/notification",authMiddleware,adminMiddleware,createNotification);
router.get("/notification",authMiddleware, getMyNotification);
router.patch("/notification/:id/read",authMiddleware,  markNotificationAsRead );
router.delete('/notification/:id',authMiddleware,deleteNotification);

console.log("NOTIFICATION ROUTER LOADED");

export default router;