import CourseOffering from "../models/CourseOffering.js";
import Course from "../models/courseModel.js";

 const createOffering = async (req, res, next) => {
  try {
    const {
      courseId,
      semester,
      academicYear,
      capacity
    } = req.body;

  
    if (!courseId || !semester || !academicYear || !capacity) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

  

    
    if (!Number.isInteger(capacity) || capacity < 1) {
      return res.status(400).json({
        success: false,
        message: "Capacity must be a positive integer"
      });
    }

 
    const existingOffering = await CourseOffering.findOne({
      course: courseId,
      semester,
      academicYear
    });

    if (existingOffering) {
      return res.status(409).json({
        success: false,
        message: "Offering already exists"
      });
    }

   
    const offering = await CourseOffering.create({
      course: courseId,
      semester,
      academicYear,
      capacity
    });

    return res.status(201).json({
      success: true,
      message: "Course offering created successfully",
      data: offering
    });

  } catch (error) {
    next(error);
  }
};

const 	getAllOfferings=async(req ,res,next)=>{
    try{
   const offerings = await CourseOffering.find()
  .populate("course");

if( offerings.length==0){
    return res.status(404).json({
        success:false,
        message:"course  is  not  found"
    });
}
res.status(200).json({
    success:true,
    message:"course feched  successfully",offerings
});

    }catch(error){
        nrxt(error);
    }
}

const getOfferingById=async(req ,res ,next)=>{
    try{
      const offering = await CourseOffering.findById(
  req.params.id
).populate("course");
if(! offering ){
    return res.status(404).json({
        success:false,
        message:"course  is  not  found"
    });
}
res.status(200).json({
    success:true,
    message:"course  feched  successfully", offering 
});


    }catch(error){
        next(error);
    }
}

const updateOffering=async(req ,res,next)=>{
    try{
      const {
      courseId,
      semester,
      academicYear,
      capacity
    } = req.body;

    const coures=await  CourseOffering.findById(courseId)
    if(!coures){
        return res.status({
            success:false,
            message:"course  is  not  found"
        });
    }
const updateOffering=await  CourseOffering.findByIdAndUpdate(
id,{$set: { courseId,
      semester,
      academicYear,
      capacity}},
            {
                new: true,
                runValidators: true}

)

if(!updateOffering){
 return res.status(404).json({
    success:false,
massage:"course  is  not  found" })
}
   res.status(200).json({
    success:true,
    message:"offering  updaye  successfully",updateOffering
   });



    }catch(error){
        next();
    }
}

const  deleteOffering=async(req ,res ,next)=>{
  try{
  const deletedOffering =
  await CourseOffering.findByIdAndDelete(
    req.params.id
  );
    if( !deletedOffering){
      return res.status(404).json({
        success:false,
        message:"deleted  course  is  not  found!"
      });
    }
res.status(200).json({
  success:true,
  message:"deleted  course  is  successfully"
})


  }catch(error){
    next();
  }
}

export { getAllOfferings, getOfferingById, updateOffering, deleteOffering, createOffering

};