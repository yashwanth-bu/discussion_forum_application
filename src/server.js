import app from './app.js';
import env from './config/env.js';
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import startSessionCleanup from "./modules/auth/sessionCleanup.js";

const PORT = env.PORT || 5000;

let server;
let cleanupTask;
let isShuttingDown = false;

// Start application
const startServer = async () => {
  
  try {
    // Connect database first
    await connectDatabase();

    cleanupTask = startSessionCleanup();

    // Start HTTP server only after DB connection
    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    // Handle HTTP server level errors only like EADDRINUSE, ECONNREFUSED, etc. (not application errors)
    // no: app-errors, zod-validation, route-not-found errors, 500 server errors, prisma query error etc. are handled in the errorHandler middleware
    server.on("error", async (error) => {
      console.error("HTTP server error:", error);

      await shutdown(1);
    });

  } catch (error) {
    console.error("Application startup failed:", error);

    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async (exitCode = 0) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log("\nShutting down application...");

  try {
    // Stop scheduling new cleanup runs
    cleanupTask?.stop();

    // Stop accepting new HTTP connections
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });

      console.log("HTTP server closed.");
    }

    // Disconnect database
    await disconnectDatabase();

    console.log("Application shut down successfully.");

    process.exit(exitCode);

  } catch (error) {
    console.error("Error during shutdown:", error);

    process.exit(1);
  }
};

// Handle Ctrl + C
process.on("SIGINT", () => {
  console.log("\nSIGINT received.");
  shutdown(0);
});

// Handle termination signal
process.on("SIGTERM", () => {
  console.log("\nSIGTERM received.");
  shutdown(0);
});

// Handle unexpected errors
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  shutdown(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
  shutdown(1);
});

// Launch application
void startServer();