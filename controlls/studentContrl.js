


import student from "../models/student.js";
import User from "../models/user.js";
import bcrypt from "bcrypt";



 const creat=async(req ,res)=>{
    try{

    console.log("CREATE STUDENT CONTROLLER REACHED");
    console.log("REQUEST BODY:", req.body);

   
     const {
  student_name,
  department,
  gender,
  studentType,
  password,
  email,
  phone,
  studentId
} = req.body;
   const foundUser = await User.findOne({ email });

if (foundUser) {
  return res.status(400).json({
    success: false,
    message: "Email already exists"
  });
}
    

      const foundStudentId = await student.findOne({ studentId });

if (foundStudentId) {
  return res.status(400).json({
    success: false,
    message: "Student ID already exists"
  });
}
      //  hashed  password
      const hashedPassword = await bcrypt.hash(password, 10);
     

    const newUser = await User.create({
  name: student_name,
  email,
  password: hashedPassword,
  role: "student"
});
// create  new   user  and  student


     const studentData = await student.create({
  user: newUser._id,
  student_name,
  studentId,
  department,
  gender,
  studentType,
  password: hashedPassword,
  email,
  phone
});

const safeStudent = studentData.toObject();
delete safeStudent.password;
res.status(201).json({
    messag:"student created successfully",studentData:safeStudent});


    }catch(error){
         console.error(error);
       res. status(500).json({message:"internal  server error"});
    }
 }  
//  get  all students


const getAllStudents = async (req, res) => {
    try {
        const foundStudents = await student.find();

       
        if (foundStudents.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Students not found"
            });
        }

        // Send response
        return res.status(200).json({
            success: true,
            message: "Students fetched successfully",
            count: foundStudents.length,
            students: foundStudents
        });

    } catch (error) {
        console.error("Get All Students Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



 // get  student  by  id  only
 const getStudentById=async(req,res,next)=>{
    try{const {id}= req.params;
       const saveStudent = await student
  .findById(id)
  .select("-password");
        if(! saveStudent){
           return res.status(404).json({
                success:false,
                message:"student  not  found"
            });
        }
        return res.status(200).json({
            success:true,
            message:"student  feached  seccessful",
           saveStudent
        });



    }catch(error){
      next(error);
    }
 };

 //update  student 
  const updatedStudent = async (req, res, next) => {
    try {
        const { id } = req.params;

        const allowedFields = [
            "student_name",
            "email",
            "phone",
            "department",
            "gender"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }

        const updatedStudent = await student.findByIdAndUpdate(
            id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedStudent) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Student updated successfully",
            updatedStudent
        });

    } catch (error) {
        next(error);
    }
};

  //  delete  student

  
   const deleteStudent=async(req,res,next)=>{
    try{
        const {id}=req.params;
         const delelteStudent=await student.findByIdAndDelete(id)
         if(!delelteStudent){
            return res.status(404).json({
                success:false,
                messgae:"deleted  student  not found"
            });
         }

         return res.status(200).json({
            success:true,
            message:"deleted student  successfully"
         })

    }catch(error){
        next(error);
    }
   }


        export  {creat,getAllStudents,getStudentById, updatedStudent, deleteStudent};
     