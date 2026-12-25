
import mongoose from "mongoose";

const greadeSchema = new mongoose.Schema({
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

    score: {
        type: Number,
        min: 0,
        max: 100,
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "released"],
        default: "pending"
    }

}, { timestamps: true });

greadeSchema.index(
    { student: 1, courseOffering: 1 },
    { unique: true }
);

const Greade = mongoose.model("greade", greadeSchema);

export default Greade;
