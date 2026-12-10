
import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    student_name: {
      type: String,
      required: true,
      trim: true
    },

    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    department: {
      type: String,
      required: true,
      trim: true
    },

    studentType: {
      type: String,
      required: true,
      enum: ["Regular", "Extension", "Distance"],
      trim: true
    },

    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female"]
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address"
      ]
    },

    phone: {
      type: String,
      required: true,
      match: [
        /^(09|07)\d{8}$/,
        "Phone number must start with 09 or 07 and contain exactly 10 digits"
      ]
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false
    }
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema);

export default Student;
