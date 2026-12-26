
import mongoose from "mongoose";

const courseRegistrationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    courseOffering: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOffering",
      required: true
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      required: true,
      default: "pending"
    },

    registeredAt: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  { timestamps: true }
);

courseRegistrationSchema.index(
  { student: 1, courseOffering: 1 },
  { unique: true }
);

const CourseRegistration =
  mongoose.models.courseRegistration ||
  mongoose.model("courseRegistration", courseRegistrationSchema);

export default CourseRegistration;
