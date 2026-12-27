import { Prisma } from "@prisma/client";

const knownErrors = {
  // Bad input
  P2000: [400, "A value is too long for this field"],
  P2011: [400, "A required value is missing"],
  P2023: [400, "Invalid data format"],

  // Not found and conflicts
  P2025: [404, "Record not found"],
  P2003: [409, "Related record constraint failed"],
  P2014: [409, "This change would break a required relation"],
  P2034: [409, "Request conflicted with another, please retry"],

  // Database unavailable
  P1001: [503, "Database is unavailable"],
  P1002: [503, "Database is unavailable"],
  P1008: [503, "Database request timed out"],
  P1017: [503, "Database connection was closed"],
  P2024: [503, "Database is busy, please retry"],
  P2037: [503, "Database is busy, please retry"],
};

// Returns { statusCode, message } for Prisma errors, otherwise null
const handlePrismaError = (err) => {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint: name the duplicated field
    if (err.code === "P2002") {
      const target = err.meta?.target;
      const fields = Array.isArray(target) ? target.join(", ") : target;

      return {
        statusCode: 409,
        message: fields ? `Already exists: ${fields}` : "Record already exists",
      };
    }

    const [statusCode, message] = knownErrors[err.code] ?? [500, "Database error"];
    return { statusCode, message };
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    return { statusCode: 503, message: "Database is unavailable" };
  }

  // Usually a bug in our query, so don't blame the client
  if (
    err instanceof Prisma.PrismaClientValidationError ||
    err instanceof Prisma.PrismaClientUnknownRequestError ||
    err instanceof Prisma.PrismaClientRustPanicError
  ) {
    return { statusCode: 500, message: "Internal server error" };
  }

  return null;
};

export default handlePrismaError;