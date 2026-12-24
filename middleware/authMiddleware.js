
import jwt from "jsonwebtoken";
import Student from "../models/student.js";

const authMiddleware = async (req, res, next) => {
  console.log("AUTH MIDDLEWARE RUNNING");

  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "No token provided"
      });
    }

    const parts = authHeader.split(" ");

    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return res.status(401).json({
        success: false,
        message: "Invalid authorization format"
      });
    }

    const token = parts[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;

    // Check Student account status on every request
    if (decoded.role === "student") {
      const student = await Student.findOne({
        user: decoded.id
      });

      if (!student || student.status !== "active") {
        return res.status(403).json({
          success: false,
          message: "Your student account is inactive. Contact the administrator."
        });
      }
    }

    console.log("AUTHENTICATED USER:", decoded.id);
    console.log("USER ROLE:", decoded.role);

    next();

  } catch (error) {
    console.log("AUTH ERROR:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid token"
    });
  }
};

export default authMiddleware;
