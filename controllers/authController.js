/* ==========================================================================
   controllers/authController.js — Auth, JWT Issuance & Profile (Module 5)
   ========================================================================== */

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

// Explicit safe response shape (defense in depth alongside User.toJSON)
function sanitizeUser(user) {
  return {
    id: user.id || (user._id ? user._id.toString() : undefined),
    name: user.name,
    email: user.email,
    bio: user.bio,
    createdAt: user.createdAt
  };
}

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is missing from environment variables.");
  }
  return jwt.sign({ sub: userId.toString() }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
}

/**
 * POST /api/auth/register
 * Validates input, checks duplicate email, hashes password, saves in MongoDB,
 * and returns a signed JWT so the user is logged in immediately.
 */
async function registerUser(req, res, next) {
  try {
    const rawBody = req.body || {};
    const name = String(rawBody.name || "").trim();
    const email = String(rawBody.email || "").trim().toLowerCase();
    const password = String(rawBody.password || "");
    const errors = {};

    if (name.length < 2) {
      errors.name = "Name must be at least 2 characters.";
    }
    if (!isValidEmail(email)) {
      errors.email = "Please provide a valid email address.";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed. Please check the required fields.",
        errors
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
        errors: { email: "This email is already registered." }
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const createdUser = await User.create({
      name,
      email,
      passwordHash
    });

    const token = signToken(createdUser._id);

    return res.status(201).json({
      success: true,
      message: "Account registered successfully.",
      token,
      user: sanitizeUser(createdUser)
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
        errors: { email: "This email is already registered." }
      });
    }

    if (err && err.name === "ValidationError") {
      const errors = {};
      for (const [field, detail] of Object.entries(err.errors || {})) {
        errors[field] = detail.message;
      }
      return res.status(400).json({
        success: false,
        message: "Validation failed. Please check your input.",
        errors
      });
    }

    return next(err);
  }
}

/**
 * POST /api/auth/login
 * Finds user in MongoDB, verifies password hash, and returns a signed JWT.
 */
async function loginUser(req, res, next) {
  try {
    const rawBody = req.body || {};
    const email = String(rawBody.email || "").trim().toLowerCase();
    const password = String(rawBody.password || "");
    const errors = {};

    if (!isValidEmail(email)) {
      errors.email = "Please provide a valid email address.";
    }
    if (password.length === 0) {
      errors.password = "Password is required.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed. Email and password are required.",
        errors
      });
    }

    const user = await User.findOne({ email });
    if (!user || !user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/auth/me
 * Protected profile endpoint — returns the currently authenticated user.
 */
function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: sanitizeUser(req.user)
  });
}

module.exports = {
  registerUser,
  loginUser,
  getMe
};
