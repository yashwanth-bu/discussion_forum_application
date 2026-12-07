import {connectDatabase}  from "./src/config/database.js";

// if no migration has been run, run the prisma generate before testing the connection
// This script is used to test the database connection

const testConnection = async () => {
  await connectDatabase();
  process.exit(0);
};

void testConnection();