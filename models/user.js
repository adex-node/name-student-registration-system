
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true
  },

  email: {
    type: String,
    required: [true, "Email is required"],
    lowercase: true,
    trim: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      "Please enter a valid email address"
    ]
  },

  password: {
    type: String,
    trim: true,
    minlength: [6, "Password must be at least 6 characters"],
    required: [true, "Password is required"]
  },

  role: {
    type: String,
    enum: ["admin", "student", "teacher"],
    default: "student"
  }
});

const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

export default User;
