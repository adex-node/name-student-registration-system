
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
            courseOffering.enrolledCount >=
            courseOffering.capacity
        ) {
            return res.status(400).json({
                success: false,
                message: "Course is full"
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
    try {
        const { id } = req.params;
        const { status } = req.body;

        const registration = await CourseRegistration.findById(id);

        if (!registration) {
            return res.status(404).json({
                success: false,
                message: "Registration not found"
            });
        }

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration status"
            });
        }

        registration.status = status;

        await registration.save();

        return res.status(200).json({
            success: true,
            message: "Registration status updated successfully",
            registration
        });

    } catch (error) {
        next(error);
    }
};



const deleteRegistration = async (req, res, next) => {
    try {
        const { id } = req.params;

        const registration =
            await CourseRegistration.findById(id);

        if (!registration) {
            return res.status(404).json({
                success: false,
                message: "Registration not found"
            });
        }

        await CourseRegistration.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Registration deleted successfully"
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
    deleteRegistration
};
