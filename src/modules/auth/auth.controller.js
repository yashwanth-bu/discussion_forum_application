import asyncHandler from "../../utils/asyncHandler.js";
import sendResponse from "../../utils/sendResponse.js";

import {
    registerUser,
    loginUser,
} from "./auth.service.js";

// Register User
export const registerController = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);

  return sendResponse(res, {
    statusCode: 201,
    message: "User registered successfully",
    data: user,
  });
});


// Login User
export const loginController = asyncHandler(async (req, res) => {
  const { user, session } = await loginUser(req.body);

  res.cookie("session", session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: session.expiresAt,
    path: "/",
  });

  return sendResponse(res, {
    statusCode: 200,
    message: "Login successful",
    data: user,
  });
});