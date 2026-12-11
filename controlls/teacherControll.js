import teacher from "../models/teacherModel.js";

import bcrpt from "bcrypt";
import User from "../models/user.js";

const createTeacher=async(req ,res ,next)=>{
    try{

const {
    fullName,
    teacherId,
    department,
    email,
    password
} = req.body;

        const existUser = await user.findOne({ email });

if (existUser) {
    return res.status(400).json({
        success: false,
        message: "users aredy exist"
    });
}

        const hashedPassword = await bcrpt.hash(password, 10);
const newUser = await user.create({
    name: fullName,
    email,
    password: hashedPassword,
    role: "teacher"
});

const newTeacher = await teacher.create({
    user: newUser._id,
    teacherId,
    fullName,
    department
});

res.status(201).json({
    success:true,
    message:"teacher  created  successfully",newTeacher
})

    }catch(error){
        next(error);
    }
}


const getAllTeacher = async (req, res, next) => {
    try {
        const ExistTeacher = await teacher.find();

        if (ExistTeacher.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Teachers not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Teachers fetched successfully",
            teachers: ExistTeacher
        });

    } catch (error) {
        next(error);
    }
};


const getTeacher = async (req, res, next) => {
    try {
        const { id } = req.params;

        const ExistTeacher = await teacher.findById(id);

        if (!ExistTeacher) {
            return res.status(404).json({
                success: false,
                message: "Teacher not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Teacher fetched successfully",
            teacher: ExistTeacher
        });

    } catch (error) {
        next(error);
    }
};

const updateTeacher = async (req, res, next) => {
    try {
        const { id } = req.params;

        const dataTeacher = await teacher.findById(id);

        if (!dataTeacher) {
            return res.status(404).json({
                success: false,
                message: "Teacher is not found"
            });
        }

        const savedTeacher = await teacher.findByIdAndUpdate(
            id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Teacher updated successfully",
            savedTeacher
        });

    } catch (error) {
        next(error);
    };
}

const deletTeacher=async(req ,res,next)=>{
    try{
        const {id}=req.params;

    const foundTeacher=await teacher.findByIdAndDelete(id)
    if(!foundTeacher){
        return res.status(404).json({
            success:false,
            message:"teacher  not  found"
        });
    }
res.status(200).json({
    success:true,
    message:"teacher deleted  successfully"
});


    }catch(error){
        next(error);
    }
}

export    {createTeacher,getAllTeacher,getTeacher ,updateTeacher, deletTeacher};