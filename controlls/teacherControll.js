
import Teacher from "../models/teacherModel.js";
import User from "../models/user.js";
import Student from "../models/student.js";
import CourseOffering from "../models/CourseOffering.js";
import CourseRegistration from "../models/CourseRegistration.js";

import bcrypt from "bcrypt";
import mongoose from "mongoose";

// CREATE TEACHER
const createTeacher = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { fullName, teacherId, department, email, password } = req.body;

    if (!fullName || !teacherId || !department || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All teacher fields are required"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedTeacherId = teacherId.trim();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists"
      });
    }

    const existingTeacher = await Teacher.findOne({
      teacherId: normalizedTeacherId
    });

    if (existingTeacher) {
      return res.status(409).json({
        success: false,
        message: "Teacher ID already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    let newTeacher;

    await session.withTransaction(async () => {
      const [newUser] = await User.create(
        [{
          name: fullName.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          role: "teacher",
          isActive: true
        }],
        { session }
      );

      [newTeacher] = await Teacher.create(
        [{
          user: newUser._id,
          teacherId: normalizedTeacherId,
          fullName: fullName.trim(),
          department: department.trim()
        }],
        { session }
      );
    });

    return res.status(201).json({
      success: true,
      message: "Teacher created successfully",
      teacher: newTeacher
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};


// GET ALL TEACHERS
const getAllTeacher = async (req, res, next) => {
  try {
    const teachers = await Teacher.find()
      .populate("user", "name email isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: teachers.length,
      teachers
    });
  } catch (error) {
    next(error);
  }
};


// GET MY TEACHER PROFILE
const getMyTeacherProfile = async (req, res, next) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can access this profile"
      });
    }

    const teacher = await Teacher.findOne({
      user: req.user.id
    }).populate("user", "name email isActive");

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found"
      });
    }

    if (
      teacher.isActive === false ||
      !teacher.user ||
      teacher.user.isActive === false
    ) {
      return res.status(403).json({
        success: false,
        message: "Your teacher account is inactive."
      });
    }

    return res.status(200).json({
      success: true,
      teacher
    });
  } catch (error) {
    next(error);
  }
};


// GET MY ASSIGNED COURSES
const getMyCourses = async (req, res, next) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can view their courses"
      });
    }

    const teacher = await Teacher.findOne({
      user: req.user.id,
      isActive: true
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Active teacher profile not found"
      });
    }

    const courses = await CourseOffering.find({
      teacher: teacher._id
    })
      .populate("course")
      .sort({ academicYear: -1, semester: 1 });

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    next(error);
  }
};


// GET APPROVED STUDENTS IN MY COURSE
const getMyStudents = async (req, res, next) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can view students"
      });
    }

    const { courseOfferingId } = req.query;

    if (!mongoose.Types.ObjectId.isValid(courseOfferingId)) {
      return res.status(400).json({
        success: false,
        message: "Valid course offering ID is required"
      });
    }

    const teacher = await Teacher.findOne({
      user: req.user.id,
      isActive: true
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Active teacher profile not found"
      });
    }

    const offering = await CourseOffering.findOne({
      _id: courseOfferingId,
      teacher: teacher._id
    });

    if (!offering) {
      return res.status(403).json({
        success: false,
        message: "This course is not assigned to you"
      });
    }

    const registrations = await CourseRegistration.find({
      courseOffering: offering._id,
      status: "approved"
    }).populate(
      "student",
      "student_name studentId department email studentType"
    );

    const students = registrations
      .filter(item => item.student)
      .map(item => item.student);

    return res.status(200).json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    next(error);
  }
};


// GET TEACHER BY ID
const getTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate("user", "name email isActive");

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Teacher fetched successfully",
      teacher
    });
  } catch (error) {
    next(error);
  }
};


// UPDATE TEACHER
const updateTeacher = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    const allowedFields = [
      "fullName",
      "teacherId",
      "department",
      "email"
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided"
      });
    }

    if (updateData.fullName !== undefined) {
      updateData.fullName = updateData.fullName.trim();
    }

    if (updateData.teacherId !== undefined) {
      updateData.teacherId = updateData.teacherId.trim();
    }

    if (updateData.department !== undefined) {
      updateData.department = updateData.department.trim();
    }

    if (updateData.email !== undefined) {
      updateData.email = updateData.email.toLowerCase().trim();
    }

    let updatedTeacher;

    await session.withTransaction(async () => {
      const existingTeacher = await Teacher.findById(id).session(session);

      if (!existingTeacher) {
        throw new Error("TEACHER_NOT_FOUND");
      }

      if (
        updateData.teacherId &&
        updateData.teacherId !== existingTeacher.teacherId
      ) {
        const duplicateId = await Teacher.findOne({
          teacherId: updateData.teacherId
        }).session(session);

        if (duplicateId) {
          throw new Error("TEACHER_ID_EXISTS");
        }
      }

      if (updateData.email) {
        const duplicateEmail = await User.findOne({
          email: updateData.email,
          _id: { $ne: existingTeacher.user }
        }).session(session);

        if (duplicateEmail) {
          throw new Error("EMAIL_EXISTS");
        }
      }

      const teacherUpdates = {};

      for (const field of ["fullName", "teacherId", "department"]) {
        if (updateData[field] !== undefined) {
          teacherUpdates[field] = updateData[field];
        }
      }

      if (Object.keys(teacherUpdates).length > 0) {
        Object.assign(existingTeacher, teacherUpdates);
        await existingTeacher.save({ session });
      }

      const userUpdates = {};

      if (updateData.fullName !== undefined) {
        userUpdates.name = updateData.fullName;
      }

      if (updateData.email !== undefined) {
        userUpdates.email = updateData.email;
      }

      if (Object.keys(userUpdates).length > 0) {
        await User.findByIdAndUpdate(
          existingTeacher.user,
          { $set: userUpdates },
          { new: true, runValidators: true, session }
        );
      }

      updatedTeacher = existingTeacher;
    });

    return res.status(200).json({
      success: true,
      message: "Teacher updated successfully",
      teacher: updatedTeacher
    });
  } catch (error) {
    if (error.message === "TEACHER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Teacher not found"
      });
    }

    if (
      error.message === "TEACHER_ID_EXISTS" ||
      error.message === "EMAIL_EXISTS"
    ) {
      return res.status(409).json({
        success: false,
        message: error.message === "EMAIL_EXISTS"
          ? "Email already exists"
          : "Teacher ID already exists"
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};


// DEACTIVATE TEACHER
const deletTeacher = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    let deactivatedTeacher;

    await session.withTransaction(async () => {
      const foundTeacher = await Teacher.findById(req.params.id).session(session);

      if (!foundTeacher) {
        throw new Error("TEACHER_NOT_FOUND");
      }

      await User.findByIdAndUpdate(
        foundTeacher.user,
        { $set: { isActive: false } },
        { session }
      );

      foundTeacher.isActive = false;
      await foundTeacher.save({ session });

      deactivatedTeacher = foundTeacher;
    });

    return res.status(200).json({
      success: true,
      message: "Teacher deactivated successfully",
      teacher: deactivatedTeacher
    });
  } catch (error) {
    if (error.message === "TEACHER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Teacher not found"
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};


// REACTIVATE TEACHER
const reactivateTeacher = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    let reactivatedTeacher;

    await session.withTransaction(async () => {
      const foundTeacher = await Teacher.findById(req.params.id).session(session);

      if (!foundTeacher) {
        throw new Error("TEACHER_NOT_FOUND");
      }

      await User.findByIdAndUpdate(
        foundTeacher.user,
        { $set: { isActive: true } },
        { session }
      );

      foundTeacher.isActive = true;
      await foundTeacher.save({ session });

      reactivatedTeacher = foundTeacher;
    });

    return res.status(200).json({
      success: true,
      message: "Teacher reactivated successfully",
      teacher: reactivatedTeacher
    });
  } catch (error) {
    if (error.message === "TEACHER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Teacher not found"
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};


// RESET TEACHER PASSWORD
const resetTeacherPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long"
      });
    }

    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedUser = await User.findByIdAndUpdate(
      teacher.user,
      { $set: { password: hashedPassword } },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "Teacher user account not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Teacher password reset successfully"
    });
  } catch (error) {
    next(error);
  }
};


export {
  createTeacher,
  getAllTeacher,
  getTeacher,
  updateTeacher,
  deletTeacher,
  reactivateTeacher,
  getMyTeacherProfile,
  resetTeacherPassword,
  getMyCourses,
  getMyStudents
};
