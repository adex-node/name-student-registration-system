import  Notification from "../models/notificationModel.js";
import Student from "../models/student.js";

 const createNotification = async (req, res, next) => {
  try {
    const { student, title, message, type } = req.body;

    const notification = await Notification.create({
      student,
      title,
      message,
      type
    });

    res.status(201).json({
      success: true,
      message: "Notification created successfully",
      notification
    });

  } catch (error) {
    next(error);
  }
};



const getMyNotification = async (req, res, next) => {
  try {
    console.log("USER ID:", req.user.id);

const student = await Student.findOne({
  user: req.user.id
});

  console.log("STUDENT RESULT:", student);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student is not found"
      });
    }

    const notifications = await Notification.find({
      student: student._id
    });

    return res.status(200).json({
      success: true,
      message: "Notifications fetched successfully",
      notifications
    });

  } catch (error) {
    next(error);
  }
};

const markNotificationAsRead = async (req, res, next) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        next(error);
    }
};

const deleteNotification = async (req, res, next) => {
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

    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      student: student._id
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};


export {createNotification, getMyNotification, markNotificationAsRead,deleteNotification };