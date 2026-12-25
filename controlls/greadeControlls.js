import Teacher from "../models/teacherModel.js";
import Student from "../models/student.js";
import CourseOffering from "../models/CourseOffering.js";
import CourseRegistration from "../models/CourseRegistration.js";
import Grade from "../models/greadeModel.js";

// 1. ADD GRADE (ADMIN)
const addGreade = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can add grades"
      });
    }

    const { studentId, courseOfferingId, score } = req.body;

    if (
      !studentId ||
      !courseOfferingId ||
      score === undefined ||
      score === null ||
      score === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const numericScore = Number(score);

    if (
      !Number.isFinite(numericScore) ||
      numericScore < 0 ||
      numericScore > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Score must be between 0 and 100"
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const courseOffering = await CourseOffering.findById(
      courseOfferingId
    );

    if (!courseOffering) {
      return res.status(404).json({
        success: false,
        message: "Course offering not found"
      });
    }

console.log("DATABASE:", CourseRegistration.db.name);
console.log("COLLECTION:", CourseRegistration.collection.name);

const allRegistrations = await CourseRegistration.find({});

console.log("TOTAL:", allRegistrations.length);
console.log("ALL REGISTRATIONS:", allRegistrations);

const registration = await CourseRegistration.findOne({
  student: student._id,
  courseOffering: courseOffering._id,
  status: "approved"
});

console.log("MATCHED REGISTRATION:", registration);

console.log("Registrations:", allRegistrations);
    if (!registration) {
      return res.status(400).json({
        success: false,
        message: "Student is not approved for this course"
      });
    }

   console.log("STUDENT ID:", student._id);
console.log("COURSE OFFERING ID:", offering._id);

const existingGrade = await Grade.findOne({
  student: student._id,
  courseOffering: offering._id
});

console.log("EXISTING GRADE:", existingGrade);

    if (existingGrade) {
      return res.status(409).json({
        success: false,
        message: "Grade already exists for this student"
      });
    }

    const grade = await Grade.create({
      student: student._id,
      courseOffering: courseOffering._id,
      score: numericScore
    });

    return res.status(201).json({
      success: true,
      message: "Grade created successfully",
      grade
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Grade already exists for this student"
      });
    }

    next(error);
  }
};


// 2. GET MY GRADES (STUDENT)
const getGreade = async (req, res, next) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can view their grades"
      });
    }

   console.log("JWT USER ID:", req.user.id);
console.log("JWT ROLE:", req.user.role);

const student = await Student.findOne({
  user: req.user.id
});

console.log("FOUND STUDENT:", student);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const grades = await Grade.find({
      student: student._id,
      status: "released"
    }).populate({
      path: "courseOffering",
      populate: {
        path: "course"
      }
    });

    return res.status(200).json({
      success: true,
      message: grades.length
        ? "Student grades fetched successfully"
        : "No released grades found",
      count: grades.length,
      grades
    });

  } catch (error) {
    next(error);
  }
};


// 3. RELEASE GRADE (ADMIN)
const releaseGrade = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can release grades"
      });
    }

    const grade = await Grade.findById(req.params.id);

    if (!grade) {
      return res.status(404).json({
        success: false,
        message: "Grade not found"
      });
    }

    if (grade.status === "released") {
      return res.status(400).json({
        success: false,
        message: "Grade has already been released"
      });
    }

    grade.status = "released";

    await grade.save();

    return res.status(200).json({
      success: true,
      message: "Grade released successfully",
      grade
    });

  } catch (error) {
    next(error);
  }
};

// 4. TEACHER ADDS STUDENT GRADE
const addTeacherGrade = async (req, res, next) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only teachers can add grades"
      });
    }

    const { studentId, courseOfferingId, score } = req.body;

    if (!studentId || !courseOfferingId || score === undefined || score === "") {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const numericScore = Number(score);

    if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 100) {
      return res.status(400).json({
        success: false,
        message: "Score must be between 0 and 100"
      });
    }

    // Find logged-in teacher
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

    // Check course assignment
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

    // Find student
    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    // Check approved registration
    const registration = await CourseRegistration.findOne({
      student: student._id,
      courseOffering: offering._id,
      status: "approved"
    });

    if (!registration) {
      return res.status(400).json({
        success: false,
        message: "Student is not approved for this course"
      });
    }

    // Prevent duplicate grade
    const existingGrade = await Grade.findOne({
      student: student._id,
      courseOffering: offering._id
    });

    if (existingGrade) {
      return res.status(409).json({
        success: false,
        message: "Grade already exists for this student"
      });
    }

    const grade = await Grade.create({
      student: student._id,
      courseOffering: offering._id,
      score: numericScore,
      status: "pending"
    });

    return res.status(201).json({
      success: true,
      message: "Grade added successfully",
      grade
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Grade already exists for this student"
      });
    }

    next(error);
  }
};



export {
  addGreade,
  getGreade,
  releaseGrade,
  addTeacherGrade
};
