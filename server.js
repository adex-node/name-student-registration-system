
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



const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));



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



app.use(express.json({ limit: "10kb" }));


app.use("/uploads", express.static("uploads"));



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




app.get("/user", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Student Registration API is working!"
  });
});



app.use(errorMiddleware);



const startServer = async () => {
  try {
    await studentDB();
      console.log("DATABASE NAME:", mongoose.connection.name);
    console.log("DATABASE HOST:", mongoose.connection.host);

    const PORT = process.env.PORT || 7000;

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log("MongoDB connected successfully");
      console.log("Allowed origins:", allowedOrigins);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
