import course from "../models/courseModel.js";
 const creatCourse=async(req ,res ,next)=>{
    try{
        const {courseName,courseCode,creditHours,department}=req.body;
      const foundCourse = await course.findOne({courseCode: courseCode });
        if(foundCourse){
          return  res.status(409).json({
                success:false,
                message:"course  aredy  exist"
            });
        }
const savecourse=await course.create({
    courseName,
   courseCode,
    creditHours,
    department
});
res.status(201).json({
    success:true,
    message:"course  created  successfully",savecourse
});


    }catch(error){
        next(error);
    }
 }


 const getCourse=async(req ,res ,next)=>{
    try{

           const foundCourse=await course.find()
       if (foundCourse.length === 0) {
    return res.status(404).json({
        message: "course not found"
    });
}

res.status(200).json({
    success:true,
    message:"course  fethed  successfully",
  foundCourse
})

    }catch(error){
        next(error);
    }
 }

const updateCourse=async(req ,res ,next)=>{
    try{
        const {id}=req.body;
                const foundCourse = await course.findById(id)
       if (foundCourse.length === 0) {
    return res.status(404).json({
        message: "course not found"
    });
}

const updateedCorse=await course.findByIdAndUpdate(id,
    req.body,{
        new:true,
       runValidators:true
    }
)

res.status(200).json({
    success:true,
    message:"course updated  is  successfully",
    updateedCorse
})
    }catch(error){
        next(error);
    }
}

const deleteCourse=async(req ,res,next)=>{
    try{
        const {id
        }=req.body;
        const foundCourse=await course.findById(id)
       if(!foundCourse) {
    return res.status(404).json({
        message: "course not found"
    });
}
const deletedCourse = await course.findByIdAndDelete(id);
res.status(200).json({
    success:true,
    message:"course  deleted  is  successfull", deletedCourse}
)
    }catch(error){
        next(error);
    }
}
export {creatCourse, getCourse, updateCourse,deleteCourse};