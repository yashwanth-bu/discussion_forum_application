import asyncHandler from "../../utils/asyncHandler.js";
import sendResponse from "../../utils/sendResponse.js";
import env from "../../config/env.js"
import getDeviceInfo from "../../utils/getDeviceInfo.js";

import {
    registerUser,
    loginUser,
    logoutUser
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
  const deviceInfo = getDeviceInfo(req)
  const { user, session } = await loginUser(req.body, deviceInfo);

  // testing process only remove this in production
  console.log("(remove in production) from src/modules/auth/auth.controller.js: loginController => token: ", session.token)

  res.cookie("session", session.token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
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


// Logout User
export const logoutController = asyncHandler(async (req, res) => {
  await logoutUser(req.session.id);

  res.clearCookie("session", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return sendResponse(res, {
    statusCode: 200,
    message: "Logout successful",
    data: null,
  });
});