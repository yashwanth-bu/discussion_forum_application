import { Router } from "express";

import validateZod from "../../middlewares/zod.validation.js";
import { registerSchema, loginSchema } from "./auth.validation.js";
import { registerController, loginController } from "./auth.controller.js";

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

export default router; 