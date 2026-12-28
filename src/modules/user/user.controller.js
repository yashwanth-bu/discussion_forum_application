import asyncHandler from "../../utils/asyncHandler.js";
import sendResponse from "../../utils/sendResponse.js";
import AppError from "../../utils/AppError.js";

// user services
import {
  getUserById,
  updateUser,
  deleteUser,
  updateUserProfile
} from "./user.service.js";


// Get User By ID
export const getUserByIdController = asyncHandler(async (req, res) => {

  if (req.user.id !== req.params.id) {
    throw new AppError("You can only access your own account", 403);
  }

  const user = await getUserById(req.params.id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return sendResponse(res, {
    statusCode: 200,
    message: "User retrieved successfully",
    data: user,
  });
});


// Update User
export const updateUserController = asyncHandler(async (req, res) => {

  if (req.user.id !== req.params.id) {
    throw new AppError("You can only update your own account", 403);
  }

  const userId = req.user.id;

  const user = await getUserById(req.params.id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const updatedUser = await updateUser(req.params.id, req.body);

  return sendResponse(res, {
    statusCode: 200,
    message: "User updated successfully",
    data: updatedUser,
  });
});


// Delete User
export const deleteUserController = asyncHandler(async (req, res) => {

  if (req.user.id !== req.params.id) {
    throw new AppError("You can only delete your own account", 403);
  }

  const user = await getUserById(req.params.id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  await deleteUser(req.params.id);

  return sendResponse(res, {
    statusCode: 200,
    message: "User deleted successfully",
    data: null,
  });
});


export const updateUserProfileController = asyncHandler(async (req, res) => {
  const profile = await updateUserProfile(req.user.id, req.body);

  return sendResponse(res, {
    statusCode: 200,
    message: "User profile updated successfully",
    data: profile,
  });
});
