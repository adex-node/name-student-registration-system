
import mongoose from "mongoose";

const courseOfferingSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "course",
      required: true
    },

    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: false,
      default: null
    },

    semester: {
      type: String,
      required: true
    },

    academicYear: {
      type: String,
      required: true
    },

    capacity: {
      type: Number,
      min: 1,
      required: true
    },

    enrolledCount: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  { timestamps: true }
);

const CourseOffering =
  mongoose.models.CourseOffering ||
  mongoose.model("CourseOffering", courseOfferingSchema);

export default CourseOffering;
