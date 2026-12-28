import rateLimit from "express-rate-limit";
import AppError from "../utils/AppError.js";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 5,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  skip: (req) =>
  process.env.NODE_ENV === "test" && !req.headers["x-test-rate-limit"],

  handler: (req, res, next) => {
    next(
      new AppError("Too many login attempts. Please try again later.", 429)
    );
  },
});