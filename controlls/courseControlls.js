
import Course from "../models/courseModel.js";


const creatCourse = async (req, res, next) => {
  try {
    const {
      courseName,
      courseCode,
      creditHours,
      department
    } = req.body;

    if (
      !courseName?.trim() ||
      !courseCode?.trim() ||
      !department?.trim() ||
      creditHours === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All course fields are required"
      });
    }

    const foundCourse = await Course.findOne({
      courseCode: courseCode.trim().toUpperCase()
    });

    if (foundCourse) {
      return res.status(409).json({
        success: false,
        message: "Course already exists"
      });
    }

    const savedCourse = await Course.create({
      courseName: courseName.trim(),
      courseCode: courseCode.trim().toUpperCase(),
      creditHours,
      department: department.trim()
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully",
      course: savedCourse
    });

  } catch (error) {
    next(error);
  }
};


const getCourse = async (req, res, next) => {
  try {
    const courses = await Course.find().sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });

  } catch (error) {
    next(error);
  }
};


const updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;

    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedCourse) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      course: updatedCourse
    });

  } catch (error) {
    next(error);
  }
};


const deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedCourse = await Course.findByIdAndDelete(id);

    if (!deletedCourse) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully",
      course: deletedCourse
    });

  } catch (error) {
    next(error);
  }
};

export {
  creatCourse,
  getCourse,
  updateCourse,
  deleteCourse
};
