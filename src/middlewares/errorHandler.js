
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

import AppError from "../utils/AppError.js";
import sendResponse from "../utils/sendResponse.js";

// Global error handler
const errorHandler = (err, req, res, next) => {
  console.error(err);

  // 1. Zod validation error
  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    return sendResponse(res, {
      statusCode: 400,
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  // 2. Router / application not found error
  if (err.statusCode === 404) {
    return sendResponse(res, {
      statusCode: 404,
      success: false,
      message: err.message || "Route not found",
    });
  }

  // 3. Application errors
  if (err instanceof AppError) {
    return sendResponse(res, {
      statusCode: err.statusCode,
      success: false,
      message: err.message,
      errors: err.errors,
    });
  }

  // 4. Prisma unique constraint error
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2002"
  ) {
    return sendResponse(res, {
      statusCode: 409,
      success: false,
      message: "Username or email already exists",
    });
  }

  // 5. Unexpected / unknown errors
  return sendResponse(res, {
    statusCode: 500,
    success: false,
    message: "Internal server error",
  });
};

export default errorHandler;