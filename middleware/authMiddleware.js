/* ==========================================================================
   middleware/authMiddleware.js — JWT Verification Middleware (Module 5)
   Reads `Authorization: Bearer <token>`, verifies signature & expiry,
   loads the user from MongoDB, and attaches `req.user`.
   ========================================================================== */

const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Missing Bearer token."
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Empty Bearer token."
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new Error("JWT_SECRET is not configured on the server."));
    }

    const decoded = jwt.verify(token, secret);
    const userId = decoded.sub || decoded.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token payload."
      });
    }

    const user = await User.findById(userId).select("-passwordHash");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account for this token no longer exists."
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Your session has expired. Please log in again."
      });
    }

    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token."
      });
    }

    return next(err);
  }
}

module.exports = authMiddleware;
