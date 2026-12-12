import { z } from "zod";

// Create User
export const createUserSchema = z.object({
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username cannot exceed 30 characters"),

  email: z.string().email("Invalid email address"),

  password: z.string()
    .min(8, "Password must be at least 8 characters"),
});


// Update User
export const updateUserSchema = z.object({
  username: z.string().min(3).max(30).optional(),

  email: z.string().email().optional(),

  password: z.string().min(8).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);


// User ID
export const userIdSchema = z.object({
  id: z.string().uuid("Invalid user ID"),
});