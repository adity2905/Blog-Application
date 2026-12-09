/* ==========================================================================
   config/db.js — MongoDB Connection Helper using Mongoose (Module 3)
   Works identically with local MongoDB or MongoDB Atlas simply by changing
   MONGODB_URI in your .env file.
   ========================================================================== */

const mongoose = require("mongoose");

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI is missing. Add it to your .env file before starting the server."
    );
  }

  try {
    const conn = await mongoose.connect(mongoUri);

    // Log only host and database name — never print MONGODB_URI (may contain credentials)
    console.log(
      `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
    );

    return conn;
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    throw err;
  }
}

module.exports = connectDB;
