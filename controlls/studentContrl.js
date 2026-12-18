



import Student from "../models/student.js";
import User from "../models/user.js";
import bcrypt from "bcrypt";
import mongoose from "mongoose";


const creat = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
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

   
    if (
      !student_name ||
      !department ||
      !gender ||
      !studentType ||
      !password ||
      !email ||
      !phone ||
      !studentId
    ) {
      return res.status(400).json({
        success: false,
        message: "All student fields are required"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

 
    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists"
      });
    }

 
    const existingStudent = await Student.findOne({
      studentId: studentId.trim()
    });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "Student ID already exists"
      });
    }

    
    const hashedPassword = await bcrypt.hash(password, 10);

    let studentData;

   
    await session.withTransaction(async () => {
      const [newUser] = await User.create(
        [{
          name: student_name,
          email: normalizedEmail,
          password: hashedPassword,
          role: "student"
        }],
        { session }
      );

      [studentData] = await Student.create(
        [{
          user: newUser._id,
          student_name,
          studentId: studentId.trim(),
          department,
          gender,
          studentType,
          email: normalizedEmail,
          phone
        }],
        { session }
      );
    });

    return res.status(201).json({
      success: true,
      message: "Student created successfully",
      student: studentData
    });

  } catch (error) {
    next(error);

  } finally {
    await session.endSession();
  }
};


const getAllStudents = async (req, res, next) => {
  try {
    const { search } = req.query;
  

    let filter = {};

    if (search && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter = {
        $or: [
          { student_name: searchRegex },
          { studentId: searchRegex },
          { email: searchRegex },
          { department: searchRegex }
        ]
      };
    }

    const students = await Student.find(filter)
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Students fetched successfully",
      count: students.length,
      students
    });

  } catch (error) {
    next(error);
  }
};






const getMyProfile = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?._id;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Invalid user ID in authentication token"
      });
    }
console.log("PROFILE USER ID:", req.user);
    const myStudent = await Student.findOne({
      user: userId
    });

    if (!myStudent) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found. Contact the administrator."
      });
    }

    return res.status(200).json({
      success: true,
      message: "My profile fetched successfully",
      student: myStudent
    });

  } catch (error) {
    next(error);
  }
};

const getStudentById = async (req, res, next) => {
  try {
    const saveStudent = await Student.findById(req.params.id)
      .select("-password");

    if (!saveStudent) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    return res.status(200).json({
      success: true,
      student: saveStudent
    });

  } catch (error) {
    next(error);
  }
};


const updatedStudent = async (req, res, next) => {
  try {
    const allowedFields = [
      "student_name",
      "email",
      "phone",
      "department",
      "gender"
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (!Object.keys(updateData).length) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided"
      });
    }

    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      student: updated
    });

  } catch (error) {
    next(error);
  }
};


const deleteStudent = async (req, res, next) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

  
    await User.findByIdAndDelete(deleted.user);

    return res.status(200).json({
      success: true,
      message: "Student and associated account deleted"
    });

  } catch (error) {
    next(error);
  }
};

export {
  creat,
  getAllStudents,
  getStudentById,
  updatedStudent,
  deleteStudent,
  getMyProfile
};
