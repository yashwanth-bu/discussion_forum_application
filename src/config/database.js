
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Connect to SQLite database
const connectDatabase = async () => {
  try {
    await prisma.$connect();
    console.log("SQLite database connected successfully.");
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
};

// Disconnect from SQLite database
const disconnectDatabase = async () => {
  try {
    await prisma.$disconnect();
    console.log("SQLite database disconnected.");
  } catch (error) {
    console.error("Database disconnection failed:", error.message);
    throw error;
  }
};

export {
  prisma,
  connectDatabase,
  disconnectDatabase,
};
