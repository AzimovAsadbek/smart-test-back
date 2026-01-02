import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoute.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger/swagger.js";
import subjectRoutes from "./routes/subjectRoute.js";
import testRoutes from "./routes/testsRoute.js";
import testStartRoute from "./routes/testStartRoute.js";
import testSubmitRoutes from "./routes/testSubmitRoute.js";
import testCheckRoutes from "./routes/testCheck.js";
import testAttemptRoutes from "./routes/testAttempts.js";
import cookieParser from "cookie-parser";
import history from "./routes/history.js";
import profileRoute from "./routes/profileRoute.js";

const app = express();

app.use(cookieParser());

app.use(express.json());
app.use(
  cors({
    origin: true, // frontend URL
    credentials: true, // cookie/refresh token uchun
  })
);

// auth routes - register, login, getme
app.use("/auth", authRoutes);
// subject routes - create, get all subjects
app.use("/subjects", subjectRoutes);

// test routes - create, get, update, delete tests
app.use("/tests", testRoutes);

// start test route
app.use("/", testStartRoute);
app.use("/", testSubmitRoutes);
app.use("/", testCheckRoutes);

app.use("/", testAttemptRoutes);

app.use("/history", history);

app.use("/", profileRoute);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default app;
