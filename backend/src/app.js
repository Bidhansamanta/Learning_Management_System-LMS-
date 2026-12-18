import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

// Data Base Route
import connectDB from "./config/connectDB.js";

// Auth Route
import authRouter from "./routes/user.route.js";

// Course Route
import courseRouter from "./routes/course.route.js";

// Instructor Route
import instructorRouter from "./routes/instructor.route.js";

dotenv.config({
  path: "./.env",
});

const app = express();

app.disable("x-powered-by");

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);

app.use(cookieParser());

const PORT = process.env.PORT || 8005;

// Auth Routes
app.use("/api/v1/user", authRouter);

// Course Routes
app.use("/api/v1/course", courseRouter);

// Instructor Routes
app.use("/api/v1/instructor", instructorRouter);

// Data Base Call
connectDB().catch((error) => {
  console.log("Error while connecting to Data Base", error);
});

app.listen(PORT, () => {
  console.log(`Server at running PORT Number is: ${PORT}`);
});
