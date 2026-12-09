/* ==========================================================================
   config/db.js — MongoDB Connection Helper using Mongoose (Serverless-Safe)
   Caches the connection across warm serverless invocations (e.g. Vercel)
   and works identically for local `npm start` or MongoDB Atlas.
   ========================================================================== */

const mongoose = require("mongoose");

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI is missing. Add it to your environment variables before starting."
    );
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!global.__codomaxMongoosePromise) {
    global.__codomaxMongoosePromise = mongoose
      .connect(mongoUri)
      .then((conn) => {
        // Log only host and database name — never print MONGODB_URI (may contain credentials)
        console.log(
          `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
        );
        return conn;
      })
      .catch((err) => {
        global.__codomaxMongoosePromise = null;
        console.error("MongoDB connection failed:", err.message);
        throw err;
      });
  }

  return global.__codomaxMongoosePromise;
}

module.exports = connectDB;
