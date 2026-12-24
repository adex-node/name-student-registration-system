
import Schedule from "../models/scheduleModel.js";
import CourseOffering from "../models/CourseOffering.js";
import Teacher from "../models/teacherModel.js";
import Student from "../models/student.js";
import CourseRegistration from "../models/CourseRegistration.js";

const isValidTime = (time) => {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);
};

const checkScheduleConflict = async ({
  day,
  startTime,
  endTime,
  room,
  offering,
  excludeId
}) => {
  const existingSchedules = await Schedule.find({
    day,
    ...(excludeId ? { _id: { $ne: excludeId } } : {})
  }).populate({
    path: "courseOffering",
    select: "teacher"
  });

  for (const existing of existingSchedules) {
   
    const overlapping =
      existing.startTime < endTime &&
      existing.endTime > startTime;

    if (!overlapping) continue;

   
    if (
      existing.room.trim().toLowerCase() ===
      room.trim().toLowerCase()
    ) {
      return "This room is already booked at that time";
    }


    const existingTeacher = existing.courseOffering?.teacher;
    const newTeacher = offering.teacher;

    if (
      existingTeacher &&
      newTeacher &&
      existingTeacher.toString() === newTeacher.toString()
    ) {
      return "This teacher already has another class at that time";
    }
  }

  return null;
};


export const createSchedule = async (req, res, next) => {
  try {
    const { courseOffering, day, startTime, endTime, room } = req.body;

    if (!courseOffering || !day || !startTime || !endTime || !room) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (!isValidTime(startTime) || !isValidTime(endTime)) {
      return res.status(400).json({
        success: false,
        message: "Time must use HH:mm format"
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        success: false,
        message: "End time must be after start time"
      });
    }

    const offering = await CourseOffering.findById(courseOffering);

    if (!offering) {
      return res.status(404).json({
        success: false,
        message: "Course offering not found"
      });
    }

    const conflict = await checkScheduleConflict({
      day,
      startTime,
      endTime,
      room,
      offering
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: conflict
      });
    }

    const schedule = await Schedule.create({
      courseOffering,
      day,
      startTime,
      endTime,
      room
    });

    res.status(201).json({
      success: true,
      message: "Schedule created successfully",
      data: schedule
    });
  } catch (error) {
    next(error);
  }
};


// Admin: View all schedules
export const getAllSchedules = async (req, res, next) => {
  try {
    const schedules = await Schedule.find()
      .populate({
        path: "courseOffering",
        populate: [
          { path: "course" },
          { path: "teacher" }
        ]
      })
      .sort({ day: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: schedules.length,
      data: schedules
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Update schedule

export const updateSchedule = async (req, res, next) => {
  try {
    const { day, startTime, endTime, room } = req.body;

    const schedule = await Schedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Schedule not found"
      });
    }

    const newDay = day ?? schedule.day;
    const newStartTime = startTime ?? schedule.startTime;
    const newEndTime = endTime ?? schedule.endTime;
    const newRoom = room ?? schedule.room;

    if (
      !isValidTime(newStartTime) ||
      !isValidTime(newEndTime)
    ) {
      return res.status(400).json({
        success: false,
        message: "Time must use HH:mm format"
      });
    }

    if (newStartTime >= newEndTime) {
      return res.status(400).json({
        success: false,
        message: "End time must be after start time"
      });
    }

    const offering = await CourseOffering.findById(
      schedule.courseOffering
    );

    const conflict = await checkScheduleConflict({
      day: newDay,
      startTime: newStartTime,
      endTime: newEndTime,
      room: newRoom,
      offering,
      excludeId: schedule._id
    });

    if (conflict) {
      return res.status(409).json({
        success: false,
        message: conflict
      });
    }

    schedule.day = newDay;
    schedule.startTime = newStartTime;
    schedule.endTime = newEndTime;
    schedule.room = newRoom;

    await schedule.save();

    res.status(200).json({
      success: true,
      message: "Schedule updated successfully",
      data: schedule
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Delete schedule
export const deleteSchedule = async (req, res, next) => {
  try {
    const schedule = await Schedule.findByIdAndDelete(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Schedule not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Schedule deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// Teacher: View schedules for assigned courses
export const getMySchedules = async (req, res, next) => {
  try {
    let offeringIds = [];

    if (req.user.role === "teacher") {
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

      offeringIds = offerings.map(item => item._id);
    } else if (req.user.role === "student") {
      const student = await Student.findOne({
        user: req.user.id,
        status: "active"
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student profile not found"
        });
      }

      const registrations = await CourseRegistration.find({
        student: student._id,
        status: "approved"
      }).select("courseOffering");

      offeringIds = registrations.map(item => item.courseOffering);
    } else {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const schedules = await Schedule.find({
      courseOffering: { $in: offeringIds }
    })
      .populate({
        path: "courseOffering",
        populate: [
          { path: "course" },
          { path: "teacher" }
        ]
      })
      .sort({ day: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: schedules.length,
      data: schedules
    });
  } catch (error) {
    next(error);
  }
};
