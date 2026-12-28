import { z } from "zod";

// Register validation
export const registerSchema = z.object({
  username: z.string().trim()
    .min(3, "Username must contain at least 3 characters")
    .max(30, "Username cannot exceed 30 characters"),

  email: z.string().trim()
    .email("Invalid email address").toLowerCase(),

  password: z.string()
    .min(8, "Password must contain at least 8 characters")
    .max(128, "Password cannot exceed 128 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(
      /[^A-Za-z0-9]/,
      "Password must contain at least one special character"
    ),
});

// Login validation
export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),

  password: z.string().min(1, "Password is required").max(128),
});