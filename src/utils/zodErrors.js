import { ZodError } from "zod";

// Returns { statusCode, message, errors } for Zod errors, otherwise null
const handleZodError = (err) => {
  if (!(err instanceof ZodError)) return null;

  return {
    statusCode: 400,
    message: "Validation failed",
    errors: err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  };
};

export default handleZodError;