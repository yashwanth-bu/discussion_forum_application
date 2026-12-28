import asyncHandler from "../../utils/asyncHandler.js";
import sendResponse from "../../utils/sendResponse.js";
import getDeviceInfo from "../../utils/getDeviceInfo.js";
import cookieOptions from "../../config/cookieOptions.js";
import { generateCsrfToken } from "../../middlewares/csrfProtection.js";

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
    ...cookieOptions,
    expires: session.expiresAt,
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

  res.clearCookie("session", cookieOptions);

  return sendResponse(res, {
    statusCode: 200,
    message: "Logout successful",
  });
});

// csrf token handler
export const getCsrfTokenController = asyncHandler(async (req, res) => {
  const csrfToken = generateCsrfToken(req, res);

  return sendResponse(res, {
    statusCode: 200,
    message: "CSRF token generated successfully",
    data: { csrfToken },
  });
});