import mongoose  from "mongoose";
  const courseSchema=new mongoose. Schema({
  courseCode: {
    type: String,
    required: true,
    unique: true
},
    courseName:{
        type:String,
        required:true,
        trim:true
    },
  creditHours:{
    type:Number,
    required:true,
    min:1,
    max:10
  },
  department:{
    type:String,
    required:true,
    trim:true,
    minLength:3
  }},{
  timestamps:true
  }
  
);

const Course = mongoose.model("course", courseSchema);
export default Course;