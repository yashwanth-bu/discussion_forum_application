import cron from "node-cron";
import { prisma } from "../../config/database.js";

const cleanupExpiredSessions = async () => {
  try {
    const { count } = await prisma.session.deleteMany({
      where: { expiresAt: { lte: new Date() } },
    });

    console.log(`Session cleanup completed. Deleted ${count} expired sessions.`);
  } catch (error) {
    console.error("Session cleanup failed:", error);
  }
};

const startSessionCleanup = () => {
  void cleanupExpiredSessions(); // run once at startup

  // then every day at midnight IST
  return cron.schedule("0 0 * * *", cleanupExpiredSessions, {
    timezone: "Asia/Kolkata",
  });
};

export default startSessionCleanup;