
import Payment from "../models/paymentModel.js";
import Student from "../models/student.js";

// 1. CREATE PAYMENT
const createPayment = async (req, res, next) => {
  try {
    const {
      semester,
      academicYear,
      amount,
      paymentMethod,
      transactionId
    } = req.body;
console.log("========== PAYMENT DEBUG ==========");
console.log("REQ.FILE:", req.file);
console.log("REQ.BODY:", req.body);
console.log("===================================");
    // Validate required fields
    if (
      !semester ||
      !academicYear ||
      amount === undefined ||
      !paymentMethod ||
      !transactionId
    ) {
      return res.status(400).json({
        success: false,
        message: "All payment fields are required"
      });
    }

    // Find logged-in student
    const student = await Student.findOne({
      user: req.user.id
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    // Regular students do not need payment
    if (student.studentType === "regular") {
      return res.status(403).json({
        success: false,
        message: "Regular students do not need to pay"
      });
    }

    // Validate amount
    const paymentAmount = Number(amount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a valid positive number"
      });
    }

    // Check duplicate transaction ID
    const cleanTransactionId = transactionId.trim();

    const existingPayment = await Payment.findOne({
      transactionId: cleanTransactionId
    });

    if (existingPayment) {
      return res.status(409).json({
        success: false,
        message: "Transaction ID already exists"
      });
    }

    // Check receipt image
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Receipt image is required"
      });
    }

    // Create payment
    const payment = await Payment.create({
      student: student._id,
      semester,
      academicYear,
      amount: paymentAmount,
      paymentMethod,
      transactionId: cleanTransactionId,
      receiptImage: `/${req.file.path.replace(/\\/g, "/")}`,
      status: "pending"
    });

    return res.status(201).json({
      success: true,
      message: "Payment submitted successfully",
      payment
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "Duplicate transaction ID or payment already submitted for this semester"
      });
    }

    next(error);
  }
};


// 2. GET ALL PAYMENTS (ADMIN)
const getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate("student")
      .populate("verifiedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments
    });

  } catch (error) {
    next(error);
  }
};


// 3. VERIFY PAYMENT (ADMIN)
const verifyPayment = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!["paid", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be paid or rejected"
      });
    }

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    if (payment.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Payment has already been processed"
      });
    }

    if (
      status === "rejected" &&
      (!rejectionReason || !rejectionReason.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required"
      });
    }

    payment.status = status;
    payment.verifiedBy = req.user.id;
    payment.verifiedAt = new Date();

    if (status === "rejected") {
      payment.rejectionReason = rejectionReason.trim();
    }

    await payment.save();

    return res.status(200).json({
      success: true,
      message: `Payment ${status} successfully`,
      payment
    });

  } catch (error) {
    next(error);
  }
};


// 4. GET MY PAYMENTS (STUDENT)
const getMyPayments = async (req, res, next) => {
  try {
    const student = await Student.findOne({
      user: req.user.id
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const payments = await Payment.find({
      student: student._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments
    });

  } catch (error) {
    next(error);
  }
};


export {
  createPayment,
  getAllPayments,
  verifyPayment,
  getMyPayments
};
