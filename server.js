
import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";

dotenv.config();

import studentDB from "./config/db.js";
import authRouter from "./router/authRouter.js";
import studentRouter from "./router/studentRouter.js";
import courseRouter from "./router/courseRouter.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import offeringRouter from "./router/offeringRouter.js";
import teacherRouter from "./router/teacherRouter.js";
import registrationRouter from "./router/registrationRouter.js";
import greadeRouter from "./router/greadeRouter.js";
import paymentRouter from "./router/paymentRouter.js";
import ntifacationRouter from "./router/notifacationRouter.js";

const app = express();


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

app.use(helmet());


app.use(cors({
  origin: process.env.CLIENT_URL,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
  credentials: true
}));


app.use(express.json({ limit: "10kb" }));


app.use("/uploads", express.static("uploads"));

app.use("/api/payment", paymentRouter);
app.use("/api/teacher", teacherRouter);
app.use("/api/registration", registrationRouter);
app.use("/", courseRouter);
app.use("/api/greade", greadeRouter);
app.use("/api", ntifacationRouter);
app.use("/api/offerings", offeringRouter);
app.use("/api", authRouter);
app.use("/", studentRouter);

app.get("/user", (req, res) => {
  res.send("hello world");
});


app.use(errorMiddleware);

const startServer = async () => {
  try {
    await studentDB();

    const PORT = process.env.PORT || 7000;

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
