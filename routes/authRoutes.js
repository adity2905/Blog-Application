/* ==========================================================================
   routes/authRoutes.js — Authentication API Routes (Module 5)
   ========================================================================== */

const express = require("express");
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", authController.registerUser);
router.post("/login", authController.loginUser);
router.get("/me", authMiddleware, authController.getMe);

module.exports = router;
