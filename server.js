
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";

dotenv.config();

import studentDB from "./config/db.js";

import authRouter from "./router/authRouter.js";
import studentRouter from "./router/studentRouter.js";
import courseRouter from "./router/courseRouter.js";
import offeringRouter from "./router/offeringRouter.js";
import teacherRouter from "./router/teacherRouter.js";
import registrationRouter from "./router/registrationRouter.js";
import greadeRouter from "./router/greadeRouter.js";
import paymentRouter from "./router/paymentRouter.js";
import ntifacationRouter from "./router/notifacationRouter.js";
import scheduleRouter from "./router/scheduleRouter.js";

import errorMiddleware from "./middleware/errorMiddleware.js";

const app = express();

// ======================================
// CORS CONFIGURATION
// ======================================

const allowedOrigins = [
  "http://localhost:5173",
  "https://name-student-registration-system-17.onrender.com",
  process.env.CLIENT_URL?.replace(/\/$/, "")
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.error("CORS blocked origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },

  methods: [
    "GET",
    "POST",
    "PATCH",
    "PUT",
    "DELETE",
    "OPTIONS"
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization"
  ],

  credentials: true,
  optionsSuccessStatus: 204
};

// CORS middleware must be before routes.
app.use(cors(corsOptions));

// Handle browser preflight requests.
app.options(/.*/, cors(corsOptions));

// ======================================
// SECURITY MIDDLEWARE
// ======================================

app.use(helmet());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

app.use(limiter);

// ======================================
// BODY PARSING
// ======================================

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// ======================================
// STATIC FILES
// ======================================

app.use("/uploads", express.static("uploads"));

// ======================================
// API ROUTES
// ======================================

app.use("/api/payment", paymentRouter);
app.use("/api/teacher", teacherRouter);
app.use("/api/registration", registrationRouter);

app.use("/api", courseRouter);
app.use("/api/greade", greadeRouter);
app.use("/api/notification", ntifacationRouter);
app.use("/api/offerings", offeringRouter);
app.use("/api", authRouter);

app.use("/api/student", studentRouter);
app.use("/api/schedule", scheduleRouter);

// ======================================
// HEALTH CHECK
// ======================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DMU Student Registration API is running!"
  });
});

app.get("/user", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Student Registration API is working!"
  });
});

// ======================================
// 404 HANDLER
// ======================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// ======================================
// GLOBAL ERROR HANDLER
// ======================================

app.use(errorMiddleware);

// ======================================
// START SERVER
// ======================================

const startServer = async () => {
  try {
    await studentDB();

    console.log("================================");
    console.log("DATABASE NAME:", mongoose.connection.name);
    console.log("DATABASE HOST:", mongoose.connection.host);
    console.log("ALLOWED ORIGINS:", allowedOrigins);
    console.log("================================");

    const PORT = process.env.PORT || 7000;

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log("MongoDB connected successfully");
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
