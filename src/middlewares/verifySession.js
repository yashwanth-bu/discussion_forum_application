import {prisma} from "../config/database.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import env from "../config/env.js"

import { hashSessionToken } from "../modules/auth/auth.utils.js";

const verifySession = asyncHandler(async (req, res, next) => {

  const token = req.cookies?.session;

  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const tokenHash = hashSessionToken(token);

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
      user: {
        select: {
          id: true,
          username: true,
          email: true,
        },
      },
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    if (session) {
      await prisma.session.delete({
        where: { id: session.id },
      });
    }

    res.clearCookie("session", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    throw new AppError("Invalid or expired session", 401);
  }

  req.user = session.user;
  req.session = {
    id: session.id,
    expiresAt: session.expiresAt,
  };

  next();
});

export default verifySession;