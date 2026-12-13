import crypto from "node:crypto";
import argon2 from "argon2";

// Hash password
export const hashPassword = async (password) => {
  return await argon2.hash(password);
};

// Verify password
// - true: Password matches.
// - false: Password doesn't match.
export const verifyPassword = async (hashedPassword, password) => {
  return await argon2.verify(hashedPassword, password);
};


// Generate secure session token
export const generateSessionToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Hash session token
export const hashSessionToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};