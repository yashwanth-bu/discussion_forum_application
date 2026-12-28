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
export const idSchema = z.object({
  id: z.string().uuid("Invalid user ID"),
});

// Session ID
export const sessionIdSchema = z.object({
  sessionId: z.string().uuid("Invalid session ID"),
});

export const userProfile = z.object({
  displayName: z.string().trim()
  .min(2, "Display name must be at least 2 characters")
  .max(50, "Display name cannot exceed 50 characters")
  .optional(),

  bio: z.string().trim()
  .max(300, "Bio cannot exceed 300 characters")
  .optional(),

  githubUrl: z.string().trim().url("Invalid GitHub URL")
  .regex(/^https:\/\/(www\.)?github\.com\/.+$/i, "Must be a valid GitHub profile URL")
  .optional(),

  country: z.string().trim()
  .max(100, "Country name cannot exceed 100 characters")
  .optional(),
});