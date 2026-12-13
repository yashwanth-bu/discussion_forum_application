import {prisma} from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import argon2 from "argon2";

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
    },
    select: {
        id: true, username: true, email: true, createdAt: true,
    },
  });
};