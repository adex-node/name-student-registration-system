import Teacher from "../models/teacherModel.js";
import Student from "../models/student.js";
import CourseOffering from "../models/CourseOffering.js";
import CourseRegistration from "../models/CourseRegistration.js";


const registerCourse = async (req, res, next) => {
    try {
        const { courseOfferingId } = req.body;

        if (!courseOfferingId) {
            return res.status(400).json({
                success: false,
                message: "Course offering ID is required"
            });
        }

        const student = await Student.findOne({
            user: req.user.id
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

       
        const courseOffering = await CourseOffering.findById(
            courseOfferingId
        ).populate("course");

        if (!courseOffering) {
            return res.status(404).json({
                success: false,
                message: "Course offering not found"
            });
        }

        if (!courseOffering.course) {
            return res.status(404).json({
                success: false,
                message: "Course not found for this offering"
            });
        }

     
        const existingRegistration =
            await CourseRegistration.findOne({
                student: student._id,
                courseOffering: courseOffering._id
            });

        if (existingRegistration) {
            return res.status(400).json({
                success: false,
                message: "Already registered for this course"
            });
        }

      
       

     
        if (
            courseOffering.course.department !== student.department
        ) {
            return res.status(400).json({
                success: false,
                message: "You are not eligible for this course"
            });
        }

       
        const registration = await CourseRegistration.create({
            student: student._id,
            courseOffering: courseOffering._id,
            status: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Course registration successful",
            registration
        });

    } catch (error) {
        next(error);
    }
};



const getAllRegistration = async (req, res, next) => {
    try {
        const registrations = await CourseRegistration.find()
            .populate("student", "-password")
            .populate({
                path: "courseOffering",
                populate: {
                    path: "course"
                }
            });

        if (registrations.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No registrations found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Registrations fetched successfully",
            registrations
        });

    } catch (error) {
        next(error);
    }
};



const getRegisterCourseById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const registration = await CourseRegistration.findById(id)
            .populate("student", "-password")
            .populate({
                path: "courseOffering",
                populate: {
                    path: "course"
                }
            });

        if (!registration) {
            return res.status(404).json({
                success: false,
                message: "Registration not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Registration fetched successfully",
            registration
        });

    } catch (error) {
        next(error);
    }
};



const updateRegistration = async (req, res, next) => {
    const session = await CourseRegistration.startSession();

    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration status"
            });
        }

        let updatedRegistration;

        await session.withTransaction(async () => {
            const registration = await CourseRegistration
                .findById(id)
                .session(session);

            if (!registration) {
                const error = new Error("Registration not found");
                error.statusCode = 404;
                throw error;
            }

            const oldStatus = registration.status;

            if (oldStatus === status) {
                updatedRegistration = registration;
                return;
            }

            const offeringId = registration.courseOffering;

            if (oldStatus !== "approved" && status === "approved") {
                const offering = await CourseOffering.findOneAndUpdate(
                    {
                        _id: offeringId,
                        $expr: {
                            $lt: ["$enrolledCount", "$capacity"]
                        }
                    },
                    { $inc: { enrolledCount: 1 } },
                    { new: true, session }
                );

                if (!offering) {
                    const error = new Error("Course is full");
                    error.statusCode = 400;
                    throw error;
                }
            }

            if (oldStatus === "approved" && status === "rejected") {
                const offering = await CourseOffering.findOneAndUpdate(
                    {
                        _id: offeringId,
                        enrolledCount: { $gt: 0 }
                    },
                    { $inc: { enrolledCount: -1 } },
                    { new: true, session }
                );

                if (!offering) {
                    throw new Error("Course enrollment count is inconsistent");
                }
            }

            registration.status = status;
            await registration.save({ session });

            updatedRegistration = registration;
        });

        return res.status(200).json({
            success: true,
            message: "Registration status updated successfully",
            registration: updatedRegistration
        });

    } catch (error) {
        next(error);
    } finally {
        await session.endSession();
    }
};



const deleteRegistration = async (req, res, next) => {
    const session = await CourseRegistration.startSession();

    try {
        const { id } = req.params;

        await session.withTransaction(async () => {
            const registration = await CourseRegistration
                .findById(id)
                .session(session);

            if (!registration) {
                const error = new Error("Registration not found");
                error.statusCode = 404;
                throw error;
            }

            if (registration.status === "approved") {
                const offering = await CourseOffering.findOneAndUpdate(
                    {
                        _id: registration.courseOffering,
                        enrolledCount: { $gt: 0 }
                    },
                    { $inc: { enrolledCount: -1 } },
                    { new: true, session }
                );

                if (!offering) {
                    throw new Error(
                        "Course enrollment count is inconsistent"
                    );
                }
            }

            await CourseRegistration.findByIdAndDelete(id).session(session);
        });

        return res.status(200).json({
            success: true,
            message: "Registration deleted successfully"
        });

    } catch (error) {
        next(error);
    } finally {
        await session.endSession();
    }
};

const getMyCourseStudents = async (req, res, next) => {
    try {
        if (req.user.role !== "teacher") {
            return res.status(403).json({
                success: false,
                message: "Only teachers can view registered students"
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
        }).select("_id");

        const offeringIds = offerings.map(item => item._id);

      
        const registrations = await CourseRegistration.find({
            courseOffering: { $in: offeringIds },
            status: { $in: ["pending", "approved"] }
        })
        .populate("student")
        .populate({
            path: "courseOffering",
            populate: {
                path: "course"
            }
        });

        return res.status(200).json({
            success: true,
            count: registrations.length,
            registrations
        });

    } catch (error) {
        next(error);
    }
};
const getMyRegistrations = async (req, res, next) => {
  try {
    const student = await Student.findOne({
      user: req.user.id
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const registrations = await CourseRegistration.find({
      student: student._id
    })
      .populate({
        path: "courseOffering",
        populate: {
          path: "course"
        }
      })
      .sort({ registeredAt: -1 });

    return res.status(200).json({
      success: true,
      count: registrations.length,
      registrations
    });

  } catch (error) {
    next(error);
  }
};
export {
    registerCourse,
    getAllRegistration,
    getRegisterCourseById,
    updateRegistration,
    deleteRegistration,
    getMyCourseStudents,
    getMyRegistrations 
    
    
};
