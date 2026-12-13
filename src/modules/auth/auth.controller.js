import asyncHandler from "../../utils/asyncHandler.js";
import sendResponse from "../../utils/sendResponse.js";

import { registerUser } from "./auth.service.js";

// Register User
export const registerController = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);

  return sendResponse(res, {
    statusCode: 201,
    message: "User registered successfully",
    data: user,
  });
});