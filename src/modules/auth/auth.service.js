import {prisma} from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import argon2 from "argon2";

import { verifyPassword } from "./auth.utils.js";

import {
  generateSessionToken,
  hashSessionToken,
} from "./auth.utils.js";


// register user service
export const registerUser = async (userData) => {
  const { username, email, password } = userData;

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ username }, { email }],
    },
  });

  if (existingUser) {
    throw new AppError("Username or email already exists", 409);
  }

  const hashedPassword = await argon2.hash(password);

  return await prisma.user.create({
    data: {
        username, email, password: hashedPassword,
        profile: { create: {} }
    },
    select: {
        id: true, username: true, email: true, createdAt: true, profile: true
    },
  });
};

// login user service
export const loginUser = async (userData, deviceInfo) => {
  const { email, password } = userData;

  // 1. Find user
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  // 2. Verify password
  const isPasswordValid = await verifyPassword(
    user.password,
    password
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  // 3. Create session
  const session = await createSession(user.id, deviceInfo);

  // 4. Return user and session
  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt,
    },
    session,
  };
};


// Create session
export const createSession = async (userId, deviceInfo) => {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);

  const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      deviceInfo: {
        create: {
          browser: deviceInfo.browser,
          os: deviceInfo.os,
          deviceType: deviceInfo.deviceType,
          appName: deviceInfo.appName,
          userAgent: deviceInfo.userAgent,
          ip: deviceInfo.ip,
        },
      }
    },
  });

  return {
    token,
    expiresAt,
  };
};

// logout service function
export const logoutUser = async (sessionId) => {
  await prisma.session.delete({
    where: {
      id: sessionId,
    },
  });
};
