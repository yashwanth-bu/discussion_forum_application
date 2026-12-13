import express from 'express';
import cors from 'cors';
import cookieParser from "cookie-parser";

import errorHandler from './middlewares/errorHandler.js';
import userRouter from "./modules/user/user.router.js";
import authRouter from "./modules/auth/auth.router.js";
import notFoundHandler from "./middlewares/notFoundHandler.js";

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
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