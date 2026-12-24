import mongoose from "mongoose";

const  courseOfferingSchema=new mongoose.Schema({
    course:{
       type: mongoose.Schema.Types.ObjectId,
    ref:"course",
    required:true
      
      

    },
    teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Teacher",
    required: false
},
    semester:{
        type:String,
        required:true
    },
  academicYear:{
    type:String,
    required:true
  },
  capacity:{
    type:Number,
    min:1,
    required:true
   
  }
  ,
  enrolledCount:{
  type: Number,

min: 0,
default: 0
  }
})

const courseOffering = mongoose.model(
    "courseOffering",
    courseOfferingSchema
);

export default  courseOffering ;