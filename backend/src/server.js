import "dotenv/config";

import app from "./app.js";

import { pool, checkDatabaseConnection } from "./config/database.js";

const PORT = process.env.PORT || 3002;



// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });

async function startServer() {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is required");
    }
    if (!process.env.JWT_ISSUER) {
      throw new Error("JWT_ISSUER is required");
    }
    // Check database connection before starting the server
    await checkDatabaseConnection();
    console.log("Database connection successful");
    
    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } 
  
  startServer().catch(async(error) => {
    console.error("Error starting server:", error);
    await pool.end(); // Close the database connection pool
    process.exit(1);
  });