import { prisma } from "../../config/database.js";
import asyncHandler from "../../utils/asyncHandler.js";
import sendResponse from "../../utils/sendResponse.js";
import env from "../../config/env.js";

const safeDeviceInfo = {
  browser: true,
  os: true,
  deviceType: true,
  appName: true,
  ip: true,
};

const safeSession = {
  id: true,
  createdAt: true,
  expiresAt: true,
  deviceInfo: {
    select: safeDeviceInfo,
  },
};

export const getSessionByUser = asyncHandler(async(req, res) => {
    const userId = req.user.id

    const sessions = await prisma.session.findMany({
        where: { userId, expiresAt: { gt: new Date() }}, // gt means greater than
        select: safeSession,
        orderBy: { createdAt: "desc" }
    });

    return sendResponse(res, {
    statusCode: 200,
    message: "Active sessions retrieved successfully",
    data: sessions,
  });
});

export const revokeSessionController = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const userId = req.user.id;

  const session = await prisma.session.delete({
    where: { id: sessionId, userId },
    select: safeSession,
  });

  const { browser, os, deviceType, appName } = session.deviceInfo ?? {};
  const client = appName || browser || "Unknown app";
  const type = deviceType ? ` (${deviceType})` : "";

  return sendResponse(res, {
    statusCode: 200,
    message: `Session revoked for ${client} on ${os || "unknown OS"}${type}`,
    data: session,
  });
});

export const revokeOtherSessionsController = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const currentSessionId = req.session?.id;

  // without this check, an undefined id would delete ALL sessions
  if (!currentSessionId) {
    throw new AppError("Current session not found", 401);
  }

  const { count } = await prisma.session.deleteMany({
    where: { userId, id: { not: currentSessionId },
    },
  });

  return sendResponse(res, {
    statusCode: 200,
    message: `Logged out from ${count} other ${count === 1 ? "session" : "sessions"}`,
    data: { count },
  });
});


export const revokeAllSessionsController = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const { count } = await prisma.session.deleteMany({
    where: { userId },
  });

  // the current session was deleted too, so remove its cookie
  res.clearCookie("session", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return sendResponse(res, {
    statusCode: 200,
    message: `Logged out from all devices (${count} ${count === 1 ? "session" : "sessions"})`,
    data: { count },
  });
});