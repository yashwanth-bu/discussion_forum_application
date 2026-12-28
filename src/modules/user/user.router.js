import { Router } from "express";

import validateZod from "../../middlewares/zod.validation.js";
import verifySession from "../../middlewares/verifySession.js";
import { doubleCsrfProtection } from "../../middlewares/csrfProtection.js";

import {
  updateUserSchema,
  idSchema,
  userProfile,
  sessionIdSchema
} from "./user.validation.js";

import {
  getUserByIdController,
  updateUserController,
  deleteUserController,
  updateUserProfileController
} from "./user.controller.js";

import { 
  getSessionByUser, 
  revokeSessionController, 
  revokeOtherSessionsController,
  revokeAllSessionsController
} from "../auth/auth.session.js";

const userRouter = Router();


// Get User By ID
userRouter.get(
  "/:id",
  verifySession,
  doubleCsrfProtection,
  validateZod(idSchema, "params"),
  getUserByIdController
);


// Update User
userRouter.patch(
  "/:id",
  verifySession,
  doubleCsrfProtection,
  validateZod(idSchema, "params"),
  validateZod(updateUserSchema),
  updateUserController
);

// Delete User
userRouter.delete(
  "/:id",
  verifySession,
  doubleCsrfProtection,
  validateZod(idSchema, "params"),
  deleteUserController
);

userRouter.patch(
  "/me/profile",
  verifySession,
  doubleCsrfProtection,
  validateZod(userProfile),
  updateUserProfileController
);

userRouter.get(
  "/me/sessions",
  verifySession,
  doubleCsrfProtection,
  getSessionByUser
);

// must come before /:sessionId
userRouter.delete(
  "/me/sessions/others",
  verifySession,
  doubleCsrfProtection,
  revokeOtherSessionsController
);

userRouter.delete(
  "/me/sessions/:sessionId",
  verifySession,
  doubleCsrfProtection,
  validateZod(sessionIdSchema, "params"),
  revokeSessionController
);

userRouter.delete(
  "/me/sessions",
  verifySession,
  doubleCsrfProtection,
  revokeAllSessionsController
);

export default userRouter;