import  express from "express";
const router=express.Router();
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import{ getAllOfferings, getOfferingById, updateOffering, deleteOffering, createOffering

}from "../controlls/offeringControl.js";


router.get("/",getAllOfferings);
router.get("/:id",adminMiddleware ,getOfferingById);
router.post("/", authMiddleware, adminMiddleware, createOffering);
router.put("/:id",adminMiddleware ,updateOffering);
router.delete("/:id",adminMiddleware ,deleteOffering);

export default router;