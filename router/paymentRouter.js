
import express from "express";
import { createPayment ,getAllPayments,verifyPayment,getMyPayments} from "../controlls/paymentControl.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import upload from "../config/multer.js";

const paymentRouter = express.Router();

paymentRouter.post(
  "/",
  authMiddleware,
  upload.single("receiptImage"),
  createPayment
);paymentRouter.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getAllPayments
);
paymentRouter.patch(
  "/:id/verify",
  authMiddleware,
  adminMiddleware,
  verifyPayment
);
paymentRouter.get(
  "/my-payments",
  authMiddleware,
  getMyPayments
);

export default paymentRouter;
