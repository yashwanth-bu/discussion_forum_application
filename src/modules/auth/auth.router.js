import { Router } from "express";

import validateZod from "../../middlewares/zod.validation.js";
import { registerSchema, loginSchema } from "./auth.validation.js";

import { 
  registerController, 
  loginController, 
  logoutController,
  getCsrfTokenController
} from "./auth.controller.js";

import verifySession from "../../middlewares/verifySession.js";
import { loginLimiter } from "../../middlewares/rateLimiter.js"
import { doubleCsrfProtection } from "../../middlewares/csrfProtection.js";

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
  loginLimiter,
  validateZod(loginSchema),
  loginController
);

// Logout
router.post(
  "/logout", 
  verifySession,
  doubleCsrfProtection,
  logoutController
);

router.get(
  "/csrf-token", 
  verifySession, 
  getCsrfTokenController
);

export default router; 