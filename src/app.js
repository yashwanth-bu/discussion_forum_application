import express from 'express';
import cors from 'cors';
import cookieParser from "cookie-parser";
import helmet from "helmet";

import errorHandler from './middlewares/errorHandler.js';
import userRouter from "./modules/user/user.router.js";
import authRouter from "./modules/auth/auth.router.js";
import notFoundHandler from "./middlewares/notFoundHandler.js";
import corsOptions from "./middlewares/corsOptions.js";
import helmetOptions from "./middlewares/helmet.js"

const app = express();

// Middleware
app.use(cors(corsOptions));
app.use(helmet(helmetOptions))
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check Endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
    success: true,
    status: "OK",
    message: "Server is running.",
  });
});

app.use("/api/auth", authRouter);

app.use("/api/users", userRouter);

app.use(notFoundHandler);
// Global error handler (must be last)
app.use(errorHandler);

export default app;