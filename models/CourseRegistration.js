import mongoose from "mongoose";

const courseRegistrationSchema=new mongoose.Schema({
  

student: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Student",
  required: true
},
  courseOffering: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "courseOffering",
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
});


courseRegistrationSchema.index(
  { student: 1, courseOffering: 1 },
  { unique: true }
);

const courseRegistration = mongoose.model(
  "courseRegistration",
  courseRegistrationSchema
);

export default courseRegistration;