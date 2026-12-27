import { Router } from "express";

import validateZod from "../../middlewares/zod.validation.js";
import verifySession from "../../middlewares/verifySession.js";

import {
  updateUserSchema,
  userIdSchema,
  userProfile
} from "./user.validation.js";

import {
  getUserByIdController,
  updateUserController,
  deleteUserController,
  updateUserProfileController
} from "./user.controller.js";

const userRouter = Router();


// Get User By ID
userRouter.get(
  "/:id",
  verifySession,
  validateZod(userIdSchema, "params"),
  getUserByIdController
);


// Update User
userRouter.patch(
  "/:id",
  verifySession,
  validateZod(userIdSchema, "params"),
  validateZod(updateUserSchema),
  updateUserController
);

// Delete User
userRouter.delete(
  "/:id",
  verifySession,
  validateZod(userIdSchema, "params"),
  deleteUserController
);

userRouter.patch(
  "/me/profile",
  verifySession,
  validateZod(userProfile),
  updateUserProfileController
);

export default userRouter;