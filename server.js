/* ==========================================================================
   server.js — Express.js Server Entry Point (Local + Vercel Serverless)
   ========================================================================== */

require("dotenv").config({ quiet: true });

const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const blogRoutes = require("./routes/blogRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Trust first reverse proxy (needed on hosts like Vercel / Render)
app.set("trust proxy", 1);

// 1. Parse incoming JSON request bodies (req.body)
app.use(express.json());

// 2. Serve the frontend statically from public/ (used locally; Vercel CDN serves public/ in prod)
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

// 3. Ensure MongoDB is connected on every /api request (crucial for serverless cold starts)
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    return next();
  } catch (err) {
    return res.status(503).json({
      success: false,
      status: "degraded",
      database: "disconnected",
      message: "Database connection unavailable."
    });
  }
});

// 4. Health-check endpoint (reports actual MongoDB connection state)
app.get("/api/health", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  return res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    status: dbReady ? "ok" : "degraded",
    database: dbReady ? "connected" : "disconnected",
    message: dbReady
      ? "Codomax Journal backend and MongoDB are running."
      : "Backend is running, but MongoDB is disconnected.",
    module: "Module 6 (Full Stack + Vercel/Atlas Ready)",
    timestamp: new Date().toISOString()
  });
});

// 5. Mount REST API routes
app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);

// 6. Return JSON 404 for unknown /api/* endpoints
app.use("/api", (req, res) => {
  return res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// 7. Global error-handling middleware
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload in request body."
    });
  }

  console.error("Unhandled server error:", err);
  const statusCode = err.status || 500;
  const isProd = process.env.NODE_ENV === "production";
  return res.status(statusCode).json({
    success: false,
    message: isProd && statusCode >= 500 ? "Internal server error." : err.message || "Internal server error."
  });
});

// Connect to MongoDB and verify required env BEFORE starting local HTTP server
async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing. Add it to your environment variables before starting.");
    }
    await connectDB();
    return app.listen(PORT, () => {
      console.log(`Codomax Journal server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Server startup aborted:", err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.startServer = startServer;
