
import Notification from "../models/notificationModel.js";
import Student from "../models/student.js";


const createNotification = async (req, res, next) => {
  try {
    const { student, title, message, type } = req.body;

    if (!student || !title || !message || !type) {
      return res.status(400).json({
        success: false,
        message: "Student, title, message and type are required"
      });
    }

    const validTypes = [
      "payment",
      "grade",
      "registration",
      "announcement"
    ];

    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification type"
      });
    }

    const studentExists = await Student.findById(student);

    if (!studentExists) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const notification = await Notification.create({
      student,
      title,
      message,
      type
    });

    return res.status(201).json({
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
    const student = await Student.findOne({
      user: req.user.id
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const notifications = await Notification.find({
      student: student._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Notifications fetched successfully",
      notifications
    });
  } catch (error) {
    next(error);
  }
};

// STUDENT: Mark my notification as read
const markNotificationAsRead = async (req, res, next) => {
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

    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        student: student._id
      },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    return res.status(200).json({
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

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

export {
  createNotification,
  getMyNotification,
  markNotificationAsRead,
  deleteNotification
};
