
import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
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
    enum: ["Regular", "Extension", "Distance"],
    required: true
  },
  gender: {
    type: String,
    enum: ["Male", "Female"],
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    match: [/^(09|07)\d{8}$/, "Invalid phone number"]
  },
  status: {
  type: String,
  enum: ["active", "inactive"],
  default: "active"
},
  
}, { timestamps: true });

const Student = mongoose.models.Student ||
  mongoose.model("Student", studentSchema);

export default Student;
