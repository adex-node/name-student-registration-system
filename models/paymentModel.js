
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    semester: {
      type: String,
      enum: ["Semester 1", "Semester 2"],
      required: true
    },

    academicYear: {
      type: String,
      required: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0
    },

    paymentMethod: {
      type: String,
      enum: ["bank", "telebirr"],
      required: true
    },

    transactionId: {
      type: String,
      required: true,
      trim: true
    },

    receiptImage: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["pending", "paid", "rejected"],
      default: "pending"
    },

    paymentDate: {
      type: Date,
      default: Date.now
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    verifiedAt: {
      type: Date,
      default: null
    },

    rejectionReason: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

// Prevent duplicate transaction IDs
paymentSchema.index(
  { transactionId: 1 },
  { unique: true }
);

// Prevent duplicate student payments for the same semester and year
paymentSchema.index(
  { student: 1, semester: 1, academicYear: 1 },
  { unique: true }
);

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
