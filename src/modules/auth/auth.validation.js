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
    .max(128, "Password cannot exceed 128 characters"),
});

// Login validation
export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),

  password: z.string().min(1, "Password is required").max(128),
});