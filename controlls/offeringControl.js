
import CourseOffering from "../models/CourseOffering.js";
import Course from "../models/courseModel.js";
import Teacher from "../models/teacherModel.js";


  const createOffering = async (req, res, next) => {
  console.log("CREATE OFFERING FUNCTION CALLED");
  try {
    const {
      courseId,
      teacherId,
      semester,
      academicYear,
      capacity
    } = req.body;
    console.log("OFFERING REQUEST:", req.body);
console.log("RECEIVED COURSE ID:", courseId);

    if (
      !courseId ||
      !teacherId ||
      !semester ||
      !academicYear ||
      capacity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
      return res.status(400).json({
        success: false,
        message: "Capacity must be a positive integer"
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    const teacher = await Teacher.findById(teacherId);

    if (!teacher || !teacher.isActive) {
      return res.status(404).json({
        success: false,
        message: "Active teacher not found"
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
      teacher: teacherId,
      semester,
      academicYear,
      capacity: Number(capacity)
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

const getAllOfferings = async (req, res, next) => {
  try {
    const offerings = await CourseOffering.find()
      .populate("course")
      .populate({
        path: "teacher",
        populate: {
          path: "user",
          select: "name email"
        }
      });

    return res.status(200).json({
      success: true,
      message: "Course offerings fetched successfully",
      offerings
    });

  } catch (error) {
    next(error);
  }
};

const getMyAssignedOfferings = async (req, res, next) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can access assigned courses"
      });
    }

    const teacher = await Teacher.findOne({
      user: req.user.id,
      isActive: true
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher profile not found"
      });
    }

    const offerings = await CourseOffering.find({
      teacher: teacher._id
    })
      .populate("course")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: offerings.length,
      offerings
    });

  } catch (error) {
    next(error);
  }
};

const getOfferingById = async (req, res, next) => {
  try {
    const offering = await CourseOffering.findById(req.params.id)
      .populate("course")
      .populate("teacher");

    if (!offering) {
      return res.status(404).json({
        success: false,
        message: "Course offering not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course offering fetched successfully",
      offering
    });

  } catch (error) {
    next(error);
  }
};

const updateOffering = async (req, res, next) => {
  try {
    const {
      courseId,
      teacherId,
      semester,
      academicYear,
      capacity
    } = req.body;

    const updates = {};

    if (courseId !== undefined) {
      const course = await Course.findById(courseId);

      if (!course) {
        return res.status(404).json({
          success: false,
          message: "Course not found"
        });
      }

      updates.course = courseId;
    }

    if (teacherId !== undefined) {
      const teacher = await Teacher.findById(teacherId);

      if (!teacher || !teacher.isActive) {
        return res.status(404).json({
          success: false,
          message: "Active teacher not found"
        });
      }

      updates.teacher = teacherId;
    }

    if (semester !== undefined) updates.semester = semester;
    if (academicYear !== undefined) updates.academicYear = academicYear;

    if (capacity !== undefined) {
      if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
        return res.status(400).json({
          success: false,
          message: "Capacity must be a positive integer"
        });
      }

      if (Number(capacity) < (await CourseOffering.findById(req.params.id))?.enrolledCount) {
        return res.status(400).json({
          success: false,
          message: "Capacity cannot be less than enrolled students"
        });
      }

      updates.capacity = Number(capacity);
    }

    const updatedOffering = await CourseOffering.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate("course")
      .populate("teacher");

    if (!updatedOffering) {
      return res.status(404).json({
        success: false,
        message: "Course offering not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course offering updated successfully",
      offering: updatedOffering
    });

  } catch (error) {
    next(error);
  }
};

const deleteOffering = async (req, res, next) => {
  try {
    const deletedOffering = await CourseOffering.findByIdAndDelete(
      req.params.id
    );

    if (!deletedOffering) {
      return res.status(404).json({
        success: false,
        message: "Course offering not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course offering deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};

export {
  getAllOfferings,
  getMyAssignedOfferings,
  getOfferingById,
  updateOffering,
  deleteOffering,
  createOffering,
  
};
