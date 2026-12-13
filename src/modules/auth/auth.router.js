import { Router } from "express";

import validateZod from "../../middlewares/zod.validation.js";
import { registerSchema } from "./auth.validation.js";
import { registerController } from "./auth.controller.js";

const router = Router();

// Register
router.post(
  "/register",
  validateZod(registerSchema),
  registerController
);

export default router; 