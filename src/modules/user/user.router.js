import { Router } from "express";

import validateZod from "../../middlewares/zod.validation.js";
import verifySession from "../../middlewares/verifySession.js";

import {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
} from "./user.models.js";

import {
  createUserController,
  getUserByIdController,
  updateUserController,
  deleteUserController,
} from "./user.controller.js";

const userRouter = Router();

// Create User
userRouter.post(
  "/",
  validateZod(createUserSchema),
  createUserController
);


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
  validateZod(userIdSchema, "params"),
  deleteUserController
);

export default userRouter;