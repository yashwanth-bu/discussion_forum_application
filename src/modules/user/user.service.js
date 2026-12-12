import { prisma } from "../../config/database.js";

// create user
export const createUser = async (data) => {
  return await prisma.user.create({
    data,
  });
};

// get User by ID
export const getUserById = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
  });
};

// update User by ID
export const updateUser = async (id, data) => {
  return await prisma.user.update({
    where: { id },
    data,
  });
};

// delete User by ID
export const deleteUser = async (id) => {
  return await prisma.user.delete({
    where: { id },
  });
};