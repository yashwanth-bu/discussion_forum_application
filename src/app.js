import express from 'express';
import cors from 'cors';
import errorHandler from './middlewares/errorHandler.js';
import userRouter from "./modules/user/user.router.js";

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Health Check Endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
    success: true,
    status: "OK",
    message: "Server is running.",
  });
});

app.use("/api/users", userRouter);

// Global error handler (must be last)
app.use(errorHandler);

export default app;