import { z } from "zod";

// Update User
export const updateUserSchema = z.object({
  username: z.string().trim()
  .min(3, "Username must contain at least 3 characters")
  .max(30, "Username cannot exceed 30 characters")
  .optional(),

  email: z.string().trim()
  .email("Invalid email address")
  .toLowerCase().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

// User ID
export const userIdSchema = z.object({
  id: z.string().uuid("Invalid user ID"),
});