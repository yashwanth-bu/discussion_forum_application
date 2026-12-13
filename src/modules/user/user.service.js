import { prisma } from "../../config/database.js";

const safeUser = {
  id: true,
  username: true,
  email: true,
  createdAt: true,
  updatedAt: true,
};

// get User by ID
export const getUserById = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
    select: safeUser,
  });
};

// update User by ID
export const updateUser = async (id, data) => {
  return await prisma.user.update({
    where: { id },
    data,
    select: safeUser,
  });
};

// delete User by ID
export const deleteUser = async (id) => {
  return await prisma.user.delete({
    where: { id },
  });
};