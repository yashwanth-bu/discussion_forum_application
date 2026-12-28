import AppError from "../utils/AppError.js";
import sendResponse from "../utils/sendResponse.js";
import handlePrismaError from "../utils/prismaErrors.js";
import handleZodError from "../utils/zodErrors.js";

// Global error handler
const errorHandler = (err, req, res, next) => {
  console.error(err);

    // 1. Zod validation error
  const zodError = handleZodError(err);

  if (zodError) {
    return sendResponse(res, {
      ...zodError,
      success: false,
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

  // 4. Prisma errors
  const prismaError = handlePrismaError(err);

  if (prismaError) {
    return sendResponse(res, {
      ...prismaError,
      success: false,
    });
  }

  // 5. CORS errors
  if (err.message === "Origin not allowed by CORS") {
    return sendResponse(res, {
      statusCode: 403,
      success: false,
      message: "Origin not allowed",
    });
  }

    // 6. CSRF errors
  if (err.code === "EBADCSRFTOKEN") {
    return sendResponse(res, {
      statusCode: 403,
      success: false,
      message: "Invalid or missing CSRF token",
    });
  }

  // 7. Unexpected / unknown errors
  return sendResponse(res, {
    statusCode: 500,
    success: false,
    message: "Internal server error",
  });
};

export default errorHandler;