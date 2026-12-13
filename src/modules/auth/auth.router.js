import { Router } from "express";

import validateZod from "../../middlewares/zod.validation.js";
import { registerSchema, loginSchema } from "./auth.validation.js";
import { registerController, loginController, logoutController } from "./auth.controller.js";
import verifySession from "../../middlewares/verifySession.js";

const router = Router();

// Register
router.post(
  "/register",
  validateZod(registerSchema),
  registerController
);

// Login
router.post(
  "/login",
  validateZod(loginSchema),
  loginController
);

// Logout
router.post(
  "/logout", 
  verifySession, 
  logoutController
);

export default router; 